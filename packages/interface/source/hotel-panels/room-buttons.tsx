import { canUseWarehouse, type Room, type RoomVisit } from '@volt/world';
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

export const RoomButtons = (props: RoomButtonsProps) => {
  const hasWarehouse = followSource(props.room, canUseWarehouse);
  return (
    <Show when={props.visit.phase !== 'outside'}>
      <PushButton isPressed={props.openPanels.has('room')} onPress={() => props.onToggle('room')}>
        This room
      </PushButton>
      <Show when={props.visit.phase === 'inside'}>
        <PushButton isPressed={props.openPanels.has('camera')} onPress={() => props.onToggle('camera')}>
          Camera
        </PushButton>
      </Show>
      <Show when={hasWarehouse()}>
        <PushButton isPressed={props.openPanels.has('warehouse')} onPress={() => props.onToggle('warehouse')}>
          Warehouse
        </PushButton>
      </Show>
      <PushButton onPress={props.navigation.leaveRoom}>Leave</PushButton>
    </Show>
  );
};
