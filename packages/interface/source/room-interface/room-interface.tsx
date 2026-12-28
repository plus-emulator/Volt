import type { Room } from '@volt/world';
import { Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import { ChatBar } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { DoorbellCard } from '../doorbell-card/doorbell-card.tsx';
import { FurnitureCard } from '../furniture-card/furniture-card.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PlacementNotice } from '../placement-notice/placement-notice.tsx';
import type { RoomView } from '../room-view.ts';

export interface RoomControls {
  readonly room: Room;
  readonly avatar: AvatarControls;
  readonly building: BuildingControls;
  readonly view: RoomView;
}

interface RoomInterfaceProps extends RoomControls {
  readonly canBuild: boolean;
  readonly navigation: NavigatorControls;
}

export const RoomInterface = (props: RoomInterfaceProps) => (
  <>
    <ChatLog room={props.room} view={props.view} />
    <DoorbellCard room={props.room} onAnswer={props.navigation.answerDoorbell} />
    <PlacementNotice room={props.room} />
    <ChatBar avatar={props.avatar} />
    <Show when={!props.building.isCarrying() && props.building.selectedFurniture()}>
      {(furniture) => <FurnitureCard furniture={furniture()} building={props.building} canBuild={props.canBuild} />}
    </Show>
  </>
);
