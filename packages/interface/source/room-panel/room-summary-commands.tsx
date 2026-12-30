import { isRightsHolder, isRoomOwner } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomSummaryProps } from './room-summary.tsx';
import styles from './room-summary.module.css';
import { useWindowTexts } from '../window-texts.tsx';

export const RoomSummaryCommands = (props: RoomSummaryProps) => {
  const text = useWindowTexts();
  const isMuted = followSource(props.room, ({ policies }) => policies.isMuted);
  const isStaffPick = followSource(props.reputation.reputation, (source) => source.isStaffPick);
  const canPick = followSource(props.player, ({ permissions }) => permissions.has('navigator.staff_pick'));
  return (
    <div class={styles['commands']}>
      <Show when={isRoomOwner(props)}>
        <PushButton onPress={() => props.onChoosePage('settings')}>{text('navigator.roomsettings')}</PushButton>
      </Show>
      <Show when={isRightsHolder(props)}>
        <PushButton onPress={() => props.onChoosePage('words')}>{text('navigator.roomsettings.roomfilter')}</PushButton>
      </Show>
      <Show when={isRoomOwner(props)}>
        <PushButton onPress={props.onEditFloor}>{text('open.floor.plan.editor')}</PushButton>
      </Show>
      <Show when={canPick()}>
        <PushButton onPress={props.reputation.commands.toggleStaffPick}>
          {text(isStaffPick() ? 'navigator.staffpicks.unpick' : 'navigator.staffpicks.pick')}
        </PushButton>
      </Show>
      <button class={styles['report']} type="button" onClick={() => props.onReport()}>
        <span class={styles['alarm']}>
          <ArtIcon name="room-alarm" title="⚑" />
        </span>
        {text('create.room.report')}
      </button>
      <Show when={isRoomOwner(props)}>
        <PushButton onPress={props.ownership.commands.switchMute}>
          {text(isMuted() ? 'navigator.muteall_on' : 'navigator.muteall_off')}
        </PushButton>
      </Show>
    </div>
  );
};
