/** KNOuX - The Living Identity. Public entry point. */
import { createExperience, DEFAULTS } from './experience.js';
import { createAudio, SIGNATURE } from './audio.js';
import { TL } from './timeline.js';
import { attachStorm } from './storm.js';
import { attachWorld } from './world.js';

/* one live instance per container: a second mount (React StrictMode, router re-entry) returns the first */
const live = new WeakMap();
function mount(options = {}) {
  const key = options.container || (typeof document !== 'undefined' ? document.body : null);
  if (!key) return createExperience(options);
  const held = live.get(key);
  if (held) return held.then((api) => (/destroyed|failed/.test(api.getState().state) ? (live.delete(key), mount(options)) : api));
  const p = createExperience(options).then((api) => attachStorm(attachWorld(api, options.container), options.container));
  live.set(key, p);
  p.catch(() => live.delete(key));
  return p;
}

export const KNOuXIdentity = Object.freeze({ version: '1.0.0', mount, defaults: DEFAULTS, timeline: TL, signature: SIGNATURE, createAudio });
export default KNOuXIdentity;
export { mount, createAudio, TL as timeline };
