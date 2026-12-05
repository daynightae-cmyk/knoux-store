/**
 * KNOuX Growth — the Signal Field's view of the channels.
 *
 * The channel catalogue (`src/data/growth.ts`) is the published practice:
 * every channel's statement, its prerequisites, its outputs, its modules and
 * its relation graph. It is tens of kilobytes of prose and it is read on the
 * server.
 *
 * The Growth page's Signal Field draws the channels as a live field: a code,
 * a name, the statement, the first prerequisite the client supplies and the
 * first artefact KNOuX produces. That is the drawing. The rest of the channel
 * record belongs to the channel's own page.
 *
 * So the projection below is the catalogue's own records, narrowed to what the
 * field draws. Nothing here is authored: every value comes from the
 * catalogue, so the field and the channel page cannot disagree.
 */

import { growthChannelsDetail } from '@/data/growth';

/** The fields the Signal Field draws. Everything else stays on the server. */
export type GrowthSignalChannel = {
  id: string;
  code: string;
  slug: string;
  name: string;
  index: string;
  statement: string;
  /** What the client is responsible for supplying. */
  prerequisite: string;
  /** What KNOuX produces. An artefact, not an outcome. */
  output: string;
};

/** Every channel, in catalogue order, narrowed to what the field draws. */
export function growthSignalChannels(): readonly GrowthSignalChannel[] {
  return growthChannelsDetail.map((channel) => ({
    id: channel.id,
    code: channel.code,
    slug: channel.slug,
    name: channel.name,
    index: channel.index,
    statement: channel.statement,
    prerequisite: channel.prerequisites[0] ?? '',
    output: channel.outputs[0] ?? '',
  }));
}
