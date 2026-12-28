import type { RoomVisit } from '@volt/world';
import { render } from '@solidjs/web';
import { type Accessor, Match, Show, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followRoom } from '../follow-room.ts';
import { HotelPanels } from '../hotel-panels/hotel-panels.tsx';
import { HotelView } from '../hotel-view/hotel-view.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PurseCard } from '../purse-card/purse-card.tsx';
import { type RoomControls, RoomInterface } from '../room-interface/room-interface.tsx';

export type ConnectionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelControls extends RoomControls {
  readonly connection: Accessor<ConnectionStatus>;
  readonly navigation: NavigatorControls;
  readonly shop: CatalogueControls;
}

const CONNECTION_MESSAGES: Readonly<Record<ConnectionStatus, string>> = {
  connecting: 'Loading the hotel…',
  signedIn: '',
  refused: 'Your login has expired. Open the hotel from the website again.',
  closed: 'The connection to the hotel was lost. Open the hotel from the website again.',
};

interface HotelStageProps extends HotelControls {
  readonly canBuild: boolean;
  readonly visit: RoomVisit;
}

const HotelStage = (props: HotelStageProps) => (
  <Switch>
    <Match when={props.visit.phase === 'inside'}>
      <RoomInterface {...props} canBuild={props.canBuild} />
    </Match>
    <Match when={props.visit.phase === 'entering'}>
      <LoadingScreen message="Entering the room…" />
    </Match>
    <Match when={props.visit.phase === 'waitingAtDoor'}>
      <LoadingScreen message="You rang the doorbell. Waiting for someone to open the door…" />
    </Match>
    <Match when={props.visit.phase === 'outside'}>
      <HotelView visit={props.visit} onEnterRoom={props.navigation.enterRoom} />
    </Match>
  </Switch>
);

const SignedInInterface = (props: HotelControls) => {
  const canBuild = followRoom(props.room, (room) => room.canBuild);
  const visit = followRoom<RoomVisit>(props.room, (room) => room.visit);
  return (
    <>
      <HotelStage {...props} canBuild={canBuild()} visit={visit()} />
      <PurseCard purse={props.shop.purse} locateImage={props.shop.locateImage} />
      <HotelPanels {...props} canBuild={canBuild()} visit={visit()} />
    </>
  );
};

const HotelInterface = (props: HotelControls) => (
  <Show
    when={props.connection() === 'signedIn'}
    fallback={<LoadingScreen message={CONNECTION_MESSAGES[props.connection()]} />}
  >
    <SignedInInterface {...props} />
  </Show>
);

export const showHotelInterface = (container: Element, controls: HotelControls): void => {
  render(() => <HotelInterface {...controls} />, container);
};
