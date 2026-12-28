import type { Room } from '@volt/world';
import { Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ChatBar, type ChatCommands } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { FurnitureCard } from '../furniture-card/furniture-card.tsx';

export interface RoomControls {
  readonly room: Room;
  readonly chat: ChatCommands;
  readonly building: BuildingControls;
  readonly findSpeakerPosition: (roomIndex: number) => number;
}

interface RoomInterfaceProps extends RoomControls {
  readonly canBuild: boolean;
}

export const RoomInterface = (props: RoomInterfaceProps) => (
  <>
    <ChatLog room={props.room} findSpeakerPosition={props.findSpeakerPosition} />
    <ChatBar commands={props.chat} />
    <Show when={!props.building.isCarrying() && props.building.selectedFurniture()}>
      {(furniture) => <FurnitureCard furniture={furniture()} building={props.building} canBuild={props.canBuild} />}
    </Show>
  </>
);
