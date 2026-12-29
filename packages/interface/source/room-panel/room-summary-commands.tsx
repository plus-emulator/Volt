import { hasGivenRights, isRoomOwner } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomSummaryProps } from './room-summary.tsx';
import styles from './room-summary.module.css';

export const RoomSummaryCommands = (props: RoomSummaryProps) => {
  const isMuted = followSource(props.room, ({ policies }) => policies.isMuted);
  const isStaffPick = followSource(props.reputation.reputation, (source) => source.isStaffPick);
  const canPick = followSource(props.player, ({ permissions }) => permissions.has('navigator.staff_pick'));
  return (
    <div class={styles['commands']}>
      <Show when={isRoomOwner(props)}>
        <PushButton onPress={() => props.onChoosePage('settings')}>Room settings</PushButton>
        <PushButton onPress={props.onEditFloor}>Open Floor Plan Editor</PushButton>
      </Show>
      <Show when={hasGivenRights(props)}>
        <PushButton onPress={() => props.onChoosePage('words')}>Room Filter</PushButton>
      </Show>
      <Show when={canPick()}>
        <PushButton onPress={props.reputation.commands.toggleStaffPick}>
          {isStaffPick() ? 'Remove from staff picked rooms' : 'Add to staff picked rooms'}
        </PushButton>
      </Show>
      <button class={styles['report']} type="button" onClick={() => props.onReport()}>
        <span class={styles['alarm']}>
          <ArtIcon name="room-alarm" title="⚑" />
        </span>
        Report this room
      </button>
      <Show when={isRoomOwner(props)}>
        <PushButton onPress={props.ownership.switchMute}>{isMuted() ? 'Unmute all' : 'Mute all'}</PushButton>
      </Show>
    </div>
  );
};
