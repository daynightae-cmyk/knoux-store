import { HomeExperience } from '@/components/HomeExperience';
import { sentinelRegistry } from '@/components/identity/sentinel-registry';
import { softwareFieldProducts } from '@/data/software-field';
import { missionSolutions } from '@/data/solutions-field';
import { awakeningStageIsComplete, awakeningStageProducts } from '@/lib/awakening/stage-products';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Digital Headquarters', 'Engineering digital systems. Discover the products and practice of KNOuX.', '/');

/**
 * The registries are read here, on the server, and handed down.
 *
 * The homepage publishes the systems, but publishing a field is not the same
 * as shipping the catalogue's evidence prose to every browser. The server
 * narrows the registry to what the page draws, so the client graph holds the
 * projection and not the catalogue.
 */
export default function Home() {
  return (
    <HomeExperience
      registry={sentinelRegistry()}
      systems={softwareFieldProducts()}
      missions={missionSolutions()}
      awakening={awakeningStageProducts()}
      awakeningComplete={awakeningStageIsComplete()}
    />
  );
}
