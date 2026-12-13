import { agentRecords, templateRecords, workflowRecords } from '../../src/lib/market-agents/registry.generated.ts';
import { agentRecordSchema, templateRecordSchema, workflowRecordSchema } from '../../src/lib/market-agents/types.ts';

for (const [label, schema, records] of [
  ['template', templateRecordSchema, templateRecords],
  ['agent', agentRecordSchema, agentRecords],
  ['workflow', workflowRecordSchema, workflowRecords],
]) {
  const failed = records.filter((record) => !schema.safeParse(record).success);
  console.log(label, 'total', records.length, 'failed', failed.length);
  for (const record of failed) {
    const result = schema.safeParse(record);
    console.log(' -', record.id ?? record.slug, JSON.stringify(result.error?.issues?.slice(0, 3)));
  }
}