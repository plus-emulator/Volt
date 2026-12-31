import type { Room } from '@volt/world';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { GroupControls } from '../group-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PurseCard } from '../purse-card/purse-card.tsx';
import { TargetedOfferBar } from '../targeted-offer-bar/targeted-offer-bar.tsx';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenEvent } from './open-event.tsx';
import { OpenQuest } from './open-quest.tsx';
import { OpenReachedLevel } from './open-reached-level.tsx';
import { OpenRoomGroup } from './open-room-group.tsx';

interface HotelPurseProps {
  readonly contributions: Contributions;
  readonly groups: GroupControls;
  readonly logoutUrl: string | undefined;
  readonly panels: OpenPanels;
  readonly progress: ProgressControls;
  readonly room: Room;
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
    <OpenEvent
      controls={props.shop.events}
      locateImage={props.shop.locateImage}
      onPromote={() => props.shop.links.follow('catalog/open/room_ad')}
    />
    <OpenQuest controls={props.progress} links={props.shop.links} />
    <OpenReachedLevel controls={props.progress} links={props.shop.links} />
    <OpenRoomGroup groups={props.groups} room={props.room} />
    <TargetedOfferBar controls={props.shop.targeted} locateImage={props.shop.locateImage} />
  </PurseCard>
);
