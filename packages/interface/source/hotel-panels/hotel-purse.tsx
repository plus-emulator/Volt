import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PurseCard } from '../purse-card/purse-card.tsx';
import { TargetedOfferBar } from '../targeted-offer-bar/targeted-offer-bar.tsx';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenQuest } from './open-quest.tsx';
import { OpenReachedLevel } from './open-reached-level.tsx';

interface HotelPurseProps {
  readonly contributions: Contributions;
  readonly logoutUrl: string | undefined;
  readonly panels: OpenPanels;
  readonly progress: ProgressControls;
  readonly shop: CatalogueControls;
}

export const HotelPurse = (props: HotelPurseProps) => (
  <PurseCard
    controls={props.shop}
    logoutUrl={props.logoutUrl}
    parts={props.contributions.parts.purse}
    progress={props.progress.progress}
    onTogglePanel={props.panels.toggle}
    onOpenSettings={(section) => props.panels.open('settings', section)}
  >
    <OpenQuest controls={props.progress} links={props.shop.links} />
    <OpenReachedLevel controls={props.progress} links={props.shop.links} />
    <TargetedOfferBar controls={props.shop.targeted} locateImage={props.shop.locateImage} />
  </PurseCard>
);
