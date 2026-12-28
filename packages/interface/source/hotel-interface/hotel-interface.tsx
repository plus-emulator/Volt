import type { RoomVisit } from '@volt/world';
import { render } from '@solidjs/web';
import { type Accessor, createSignal, lazy, Loading, Match, Show, Switch } from 'solid-js';
import { followRoom } from '../follow-room.ts';
import { HotelView } from '../hotel-view/hotel-view.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type RoomControls, RoomInterface } from '../room-interface/room-interface.tsx';
import { Toolbar } from '../toolbar/toolbar.tsx';

const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

export type ConnectionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelControls extends RoomControls {
  readonly connection: Accessor<ConnectionStatus>;
  readonly navigation: NavigatorControls;
}

const CONNECTION_MESSAGES: Readonly<Record<ConnectionStatus, string>> = {
  connecting: 'Loading the hotel…',
  signedIn: '',
  refused: 'Your login has expired. Open the hotel from the website again.',
  closed: 'The connection to the hotel was lost. Open the hotel from the website again.',
};

const SignedInInterface = (props: HotelControls) => {
  const canBuild = followRoom(props.room, (room) => room.canBuild);
  const visit = followRoom<RoomVisit>(props.room, (room) => room.visit);
  const [isInventoryOpen, setIsInventoryOpen] = createSignal(false);
  const [isNavigatorOpen, setIsNavigatorOpen] = createSignal<boolean>(() => visit().phase === 'outside');
  return (
    <>
      <Switch>
        <Match when={visit().phase === 'inside'}>
          <RoomInterface {...props} canBuild={canBuild()} />
        </Match>
        <Match when={visit().phase === 'entering'}>
          <LoadingScreen message="Entering the room…" />
        </Match>
        <Match when={visit().phase === 'waitingAtDoor'}>
          <LoadingScreen message="You rang the doorbell. Waiting for someone to open the door…" />
        </Match>
        <Match when={visit().phase === 'outside'}>
          <HotelView visit={visit()} onEnterRoom={props.navigation.enterRoom} />
        </Match>
      </Switch>
      <Toolbar>
        <PushButton isPressed={isNavigatorOpen()} onPress={() => setIsNavigatorOpen((isOpen) => !isOpen)}>
          Rooms
        </PushButton>
        <PushButton isPressed={isInventoryOpen()} onPress={() => setIsInventoryOpen((isOpen) => !isOpen)}>
          Inventory
        </PushButton>
        <Show when={visit().phase !== 'outside'}>
          <PushButton onPress={props.navigation.leaveRoom}>Leave</PushButton>
        </Show>
      </Toolbar>
      <Loading>
        <Show when={isInventoryOpen() && !props.building.isCarrying()}>
          <InventoryPanel building={props.building} canBuild={canBuild()} onClose={() => setIsInventoryOpen(false)} />
        </Show>
      </Loading>
      <Loading>
        <Show when={isNavigatorOpen()}>
          <NavigatorPanel controls={props.navigation} onClose={() => setIsNavigatorOpen(false)} />
        </Show>
      </Loading>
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
