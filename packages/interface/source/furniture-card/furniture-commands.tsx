import type { FurniturePermissions } from '@volt/world';
import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import styles from './furniture-card.module.css';

interface FurnitureCommandsProps {
  readonly furniture: SelectedFurniture;
  readonly permissions: FurniturePermissions;
  readonly controls: RoomControls;
}

export const FurnitureCommands = (props: FurnitureCommandsProps) => {
  const { building, contributions } = props.controls;
  const canUse = () => props.permissions.canUse || building.hasPurposeForPlayer(props.furniture);
  const canPickUp = () => props.permissions.canCollect || props.permissions.canSendBack;
  return (
    <div class={styles['commands']}>
      <Show when={props.permissions.canMove}>
        <PushButton onPress={() => building.carryFromRoom(props.furniture)}>Move</PushButton>
        <Show when={props.furniture.kind === 'floor'}>
          <PushButton onPress={() => building.turn(props.furniture)}>Rotate</PushButton>
        </Show>
      </Show>
      <Show when={canPickUp()}>
        <PushButton onPress={() => building.pickUp(props.furniture)}>
          {props.permissions.canCollect ? 'Pick up' : 'Eject'}
        </PushButton>
      </Show>
      <Show when={canUse()}>
        <PushButton onPress={() => building.use(props.furniture)}>Use</PushButton>
      </Show>
      <TargetButtons buttons={contributions.buttons.furniture} target={props.furniture} />
    </div>
  );
};
