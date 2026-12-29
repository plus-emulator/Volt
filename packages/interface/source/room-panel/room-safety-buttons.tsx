import { isRoomOwner, type Room } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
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

const GiveUpRights = (props: Pick<RoomSafetyButtonsProps, 'controls'>) => {
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <Show when={isAsking()} fallback={<PushButton onPress={() => setIsAsking(true)}>Give up my rights</PushButton>}>
      <span class={styles['question']}>Give up your rights in this room? Only the owner can give them back.</span>
      <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
      <PushButton onPress={props.controls.giveUpRights}>Give up</PushButton>
    </Show>
  );
};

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
        <GiveUpRights controls={props.controls} />
      </Show>
    </div>
  );
};
