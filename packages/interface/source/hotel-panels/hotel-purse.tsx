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
    controls={props.controls.catalogue}
    parts={props.controls.contributions.parts.purse}
    progress={props.controls.progress.progress}
    onLogOut={props.controls.logOut}
    onTogglePanel={props.panels.toggle}
    onOpenSettings={(section) => props.panels.open('settings', section)}
  >
    <OpenEvent
      controls={props.controls.catalogue.events}
      locateImage={props.controls.catalogue.locateImage}
      onPromote={() => props.controls.catalogue.links.follow('catalog/open/room_ad')}
    />
    <OpenQuest controls={props.controls.progress} links={props.controls.catalogue.links} />
    <OpenReachedLevel controls={props.controls.progress} links={props.controls.catalogue.links} />
    <OpenRoomGroup controls={props.controls} />
    <OpenOfferBar controls={props.controls.catalogue} />
  </PurseCard>
);
