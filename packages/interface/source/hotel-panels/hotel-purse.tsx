import type { HotelControls } from '../hotel-controls.ts';
import { PurseCard } from '../purse-card/purse-card.tsx';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenEvent } from './open-event.tsx';
import { OpenOfferBar } from './open-offer-bar.tsx';
import { OpenQuest } from './open-quest.tsx';
import { OpenReachedLevel } from './open-reached-level.tsx';
import { OpenRoomGroup } from './open-room-group.tsx';

interface HotelPurseProps {
  readonly controls: HotelControls;
  readonly panels: OpenPanels;
}

export const HotelPurse = (props: HotelPurseProps) => (
  <PurseCard
    controls={props.controls.shop}
    parts={props.controls.contributions.parts.purse}
    progress={props.controls.progress.progress}
    onLogOut={props.controls.logOut}
    onTogglePanel={props.panels.toggle}
    onOpenSettings={(section) => props.panels.open('settings', section)}
  >
    <OpenEvent
      controls={props.controls.shop.events}
      locateImage={props.controls.shop.locateImage}
      onPromote={() => props.controls.shop.links.follow('catalog/open/room_ad')}
    />
    <OpenQuest controls={props.controls.progress} links={props.controls.shop.links} />
    <OpenReachedLevel controls={props.controls.progress} links={props.controls.shop.links} />
    <OpenRoomGroup controls={props.controls} />
    <OpenOfferBar controls={props.controls.shop} />
  </PurseCard>
);
