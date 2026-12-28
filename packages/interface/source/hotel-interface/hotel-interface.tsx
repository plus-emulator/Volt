import type { Room } from '@volt/world';
import { render } from '@solidjs/web';
import { type Accessor, createSignal, lazy, Loading, onCleanup, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ChatBar, type ChatCommands } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { followRoom } from '../follow-room.ts';
import { FurnitureCard } from '../furniture-card/furniture-card.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { Toolbar } from '../toolbar/toolbar.tsx';

const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });

export type ConnectionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelControls {
  readonly room: Room;
  readonly connection: Accessor<ConnectionStatus>;
  readonly chat: ChatCommands;
  readonly building: BuildingControls;
  readonly findSpeakerPosition: (roomIndex: number) => number;
}

const LOADING_MESSAGES: Readonly<Record<ConnectionStatus, string>> = {
  connecting: 'Loading the hotel…',
  signedIn: 'Entering the room…',
  refused: 'Your login has expired. Open the hotel from the website again.',
  closed: 'The connection to the hotel was lost. Open the hotel from the website again.',
};

const RoomInterface = (props: HotelControls) => {
  const [isInventoryOpen, setIsInventoryOpen] = createSignal(false);
  const canBuild = followRoom(props.room, (room) => room.canBuild);
  return (
    <>
      <ChatLog room={props.room} findSpeakerPosition={props.findSpeakerPosition} />
      <ChatBar commands={props.chat} />
      <Toolbar isInventoryOpen={isInventoryOpen()} onToggleInventory={() => setIsInventoryOpen((isOpen) => !isOpen)} />
      <Show when={!props.building.isCarrying() && props.building.selectedFurniture()}>
        {(furniture) => <FurnitureCard furniture={furniture()} building={props.building} canBuild={canBuild()} />}
      </Show>
      <Show when={isInventoryOpen() && !props.building.isCarrying()}>
        <Loading>
          <InventoryPanel building={props.building} canBuild={canBuild()} onClose={() => setIsInventoryOpen(false)} />
        </Loading>
      </Show>
    </>
  );
};

const HotelInterface = (props: HotelControls) => {
  const [isInRoom, setIsInRoom] = createSignal(false);
  const stopFollowing = props.room.subscribe(({ kind }) => {
    if (kind === 'entered') setIsInRoom(true);
    if (kind === 'cleared') setIsInRoom(false);
  });
  onCleanup(stopFollowing);
  return (
    <Show
      when={isInRoom() && props.connection() === 'signedIn'}
      fallback={<LoadingScreen message={LOADING_MESSAGES[props.connection()]} />}
    >
      <RoomInterface {...props} />
    </Show>
  );
};

export const showHotelInterface = (container: Element, controls: HotelControls): void => {
  render(() => <HotelInterface {...controls} />, container);
};
