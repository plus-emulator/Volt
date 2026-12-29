import type { RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface RoomButtonsProps {
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
  readonly isRoomOpen: boolean;
  readonly onToggleRoom: () => void;
}

export const RoomButtons = (props: RoomButtonsProps) => (
  <Show when={props.visit.phase !== 'outside'}>
    <PushButton isPressed={props.isRoomOpen} onPress={props.onToggleRoom}>
      This room
    </PushButton>
    <PushButton onPress={props.navigation.leaveRoom}>Leave</PushButton>
  </Show>
);
