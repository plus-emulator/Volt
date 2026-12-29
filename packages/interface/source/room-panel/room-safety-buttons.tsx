import { isRoomOwner, type Room } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-panel.module.css';

interface RoomSafetyButtonsProps {
  readonly controls: OwnershipControls;
  readonly room: Room;
  readonly onReport: () => void;
  readonly onEditFloor: () => void;
}

const RIGHTS_HOLDER = 1;

export const RoomSafetyButtons = (props: RoomSafetyButtonsProps) => {
  const isOwner = followSource(props.room, isRoomOwner);
  const hasGivenRights = followSource(props.room, ({ rightsLevel }) => rightsLevel === RIGHTS_HOLDER);
  const isMuted = followSource(props.room, ({ policies }) => policies.isMuted);
  return (
    <div class={styles['commands']}>
      <Show
        when={isOwner()}
        fallback={
          <PushButton onPress={props.onReport}>
            <ArtIcon name="report" title="" /> Report this room
          </PushButton>
        }
      >
        <PushButton isPressed={isMuted()} onPress={props.controls.switchMute}>
          {isMuted() ? 'Let visitors talk' : 'Mute this room'}
        </PushButton>
        <PushButton onPress={props.onEditFloor}>Change the floor</PushButton>
      </Show>
      <Show when={hasGivenRights()}>
        <ConfirmedButton
          title="Give up my rights"
          question="Give up your rights in this room?"
          consequence="Only the owner can give them back."
          onConfirm={props.controls.giveUpRights}
        />
      </Show>
    </div>
  );
};
