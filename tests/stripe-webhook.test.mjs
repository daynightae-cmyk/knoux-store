import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const webhook = await import('../src/lib/commerce/stripe-webhook.ts');

const SECRET = 'whsec_test_secret';
const NOW = 1_700_000_000_000; // ms

function sign(payload, secret = SECRET, t = Math.floor(NOW / 1000)) {
  const signature = createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex');
  return `t=${t},v1=${signature}`;
}

const sessionEvent = (overrides = {}) =>
  JSON.stringify({
    id: 'evt_1',
    type: 'checkout.session.completed',
    data: { object: { id: 'cs_test_1', client_reference_id: 'KX-261202-ABCDEF', payment_status: 'paid', ...overrides } },
  });

// ------------------------------------------------------------- signature

test('a correctly signed payload verifies', () => {
  const payload = sessionEvent();
  assert.deepEqual(webhook.verifyStripeSignature(payload, sign(payload), SECRET, { nowMs: NOW }), { ok: true });
});

test('a tampered payload, wrong secret or expired timestamp is refused', () => {
  const payload = sessionEvent();
  const header = sign(payload);
  const tampered = payload.replace('ABCDEF', 'ZZZZZZ');
  assert.equal(webhook.verifyStripeSignature(tampered, header, SECRET, { nowMs: NOW }).reason, 'mismatch');
  assert.equal(webhook.verifyStripeSignature(payload, sign(payload, 'whsec_other'), SECRET, { nowMs: NOW }).reason, 'mismatch');

  const old = Math.floor(NOW / 1000) - 1000;
  assert.equal(
    webhook.verifyStripeSignature(payload, sign(payload, SECRET, old), SECRET, { nowMs: NOW }).reason,
    'timestamp-out-of-tolerance',
  );
});

test('missing or malformed signature material is refused', () => {
  const payload = sessionEvent();
  assert.equal(webhook.verifyStripeSignature(payload, null, SECRET).reason, 'missing-signature');
  assert.equal(webhook.verifyStripeSignature(payload, 'garbage', SECRET).reason, 'malformed');
  assert.equal(webhook.verifyStripeSignature(payload, 't=123', SECRET).reason, 'malformed');
  assert.equal(webhook.verifyStripeSignature(payload, sign(payload), '').reason, 'missing-secret');
});

test('any matching v1 signature is accepted during rotation', () => {
  const payload = sessionEvent();
  const header = `${sign(payload)},v1=deadbeef`;
  assert.deepEqual(webhook.verifyStripeSignature(payload, header, SECRET, { nowMs: NOW }), { ok: true });
});

// ----------------------------------------------------------------- parse

test('events are parsed only when they carry id, type and an object', () => {
  assert.equal(webhook.parseStripeEvent(sessionEvent()).ok, true);
  assert.equal(webhook.parseStripeEvent('not-json').ok, false);
  assert.equal(webhook.parseStripeEvent(JSON.stringify({ type: 'x', data: { object: {} } })).ok, false);
  assert.equal(webhook.parseStripeEvent(JSON.stringify({ id: 'e', data: { object: {} } })).ok, false);
  assert.equal(webhook.parseStripeEvent(JSON.stringify({ id: 'e', type: 'x', data: {} })).ok, false);
});

// ----------------------------------------------------------- settlement

test('only a paid checkout settles; an unpaid completed session does not', () => {
  const paid = webhook.describeSettlement(webhook.parseStripeEvent(sessionEvent()).event);
  assert.deepEqual(paid, { kind: 'paid', reference: 'KX-261202-ABCDEF', paymentRef: 'cs_test_1' });

  const unpaid = webhook.describeSettlement(
    webhook.parseStripeEvent(sessionEvent({ payment_status: 'unpaid' })).event,
  );
  assert.equal(unpaid.kind, 'ignored');

  const asyncPaid = webhook.describeSettlement(
    webhook.parseStripeEvent(
      JSON.stringify({ id: 'evt_2', type: 'checkout.session.async_payment_succeeded', data: { object: { id: 'cs_2', client_reference_id: 'KX-1' } } }),
    ).event,
  );
  assert.equal(asyncPaid.kind, 'paid');
});

test('failed payments are recorded but never settle an order', () => {
  const failed = webhook.describeSettlement(
    webhook.parseStripeEvent(
      JSON.stringify({ id: 'evt_3', type: 'checkout.session.async_payment_failed', data: { object: { id: 'cs_3', client_reference_id: 'KX-3' } } }),
    ).event,
  );
  assert.deepEqual(failed, { kind: 'failed', reference: 'KX-3', paymentRef: 'cs_3' });
});

test('a reference is read from metadata when client_reference_id is absent', () => {
  const fromMetadata = webhook.describeSettlement(
    webhook.parseStripeEvent(
      JSON.stringify({
        id: 'evt_4',
        type: 'payment_intent.payment_failed',
        data: { object: { id: 'pi_4', metadata: { knoux_reference: 'KX-4' } } },
      }),
    ).event,
  );
  assert.deepEqual(fromMetadata, { kind: 'failed', reference: 'KX-4', paymentRef: 'pi_4' });
});

test('unhandled events and events without a reference are ignored', () => {
  const unhandled = webhook.describeSettlement(
    webhook.parseStripeEvent(JSON.stringify({ id: 'e', type: 'customer.created', data: { object: { id: 'cus_1' } } })).event,
  );
  assert.equal(unhandled.kind, 'ignored');

  const noRef = webhook.describeSettlement(
    webhook.parseStripeEvent(sessionEvent({ client_reference_id: null })).event,
  );
  assert.equal(noRef.kind, 'ignored');
});