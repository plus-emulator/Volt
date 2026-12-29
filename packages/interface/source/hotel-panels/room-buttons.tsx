import type { Room, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { PanelName } from './panel-buttons.tsx';

interface RoomButtonsProps {
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
  readonly room: Room;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

const GROUP_ADMIN = 3;

export const RoomButtons = (props: RoomButtonsProps) => {
  const rightsLevel = followSource(props.room, (room) => room.rightsLevel);
  return (
    <Show when={props.visit.phase !== 'outside'}>
      <PushButton isPressed={props.openPanels.has('room')} onPress={() => props.onToggle('room')}>
        This room
      </PushButton>
      <Show when={rightsLevel() >= GROUP_ADMIN}>
        <PushButton isPressed={props.openPanels.has('warehouse')} onPress={() => props.onToggle('warehouse')}>
          Warehouse
        </PushButton>
      </Show>
      <PushButton onPress={props.navigation.leaveRoom}>Leave</PushButton>
    </Show>
  );
};
