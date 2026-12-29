import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import styles from './room-panel.module.css';

interface RoomRatingProps {
  readonly controls: RoomReputationControls;
  readonly player: Player;
}

export const RoomRating = (props: RoomRatingProps) => {
  const { commands, reputation } = props.controls;
  const rating = followSource(reputation, (source) => source.rating);
  const canRate = followSource(reputation, (source) => source.canRate);
  const isStaffPick = followSource(reputation, (source) => source.isStaffPick);
  const canPick = followSource(props.player, ({ permissions }) => permissions.has('navigator.staff_pick'));
  return (
    <div class={styles['buttons']}>
      <span>
        Rating: <strong>{rating().toLocaleString()}</strong>
      </span>
      <Show when={canRate()}>
        <PushButton onPress={commands.praise}>I like this room</PushButton>
      </Show>
      <Show when={canPick()} fallback={isStaffPick() && 'Picked by the staff'}>
        <PushButton isPressed={isStaffPick()} onPress={commands.toggleStaffPick}>
          Staff pick
        </PushButton>
      </Show>
    </div>
  );
};
