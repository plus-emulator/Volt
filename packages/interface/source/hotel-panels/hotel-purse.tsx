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
    controls={props.controls}
    onTogglePanel={props.panels.toggle}
    onOpenSettings={(section) => props.panels.open('settings', section)}
  >
    <OpenEvent
      controls={props.controls}
      locateImage={props.controls.locateImage}
      onPromote={() => props.controls.links.follow('catalog/open/room_ad')}
    />
    <OpenQuest controls={props.controls.progress} links={props.controls.links} />
    <OpenReachedLevel controls={props.controls.progress} links={props.controls.links} />
    <OpenRoomGroup controls={props.controls} />
    <OpenOfferBar controls={props.controls} />
  </PurseCard>
);
