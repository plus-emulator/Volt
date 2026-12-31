import { Portal } from '@solidjs/web';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './general-page.module.css';
import { RoomConfirmation } from './room-confirmation.tsx';

export interface RoomDeletionProps {
  readonly isInside: boolean;
  readonly isHome: boolean;
  readonly hasGroup: boolean;
  readonly onDelete: () => void;
}

const HOME_REFUSAL = ['navigator.delete.homeroom.title', 'navigator.delete.homeroom.body'] as const;
const GROUP_REFUSAL = ['group.deletebase.title', 'group.deletebase.body'] as const;

export const RoomDeletion = (props: RoomDeletionProps) => {
  const text = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  const stopAsking = (): void => {
    setIsAsking(false);
  };
  const findRefusal = (): readonly [WindowTextKey, WindowTextKey] | undefined => {
    if (props.isHome) return HOME_REFUSAL;
    return props.hasGroup ? GROUP_REFUSAL : undefined;
  };
  const Question = () => (
    <Show
      when={findRefusal()}
      fallback={
        <RoomConfirmation
          title={text('navigator.roomsettings')}
          text={text('navigator.roomsettings.deleteroom.confirm.message')}
          onConfirm={props.onDelete}
          onClose={stopAsking}
        />
      }
    >
      {(refusal) => (
        <Portal>
          <ModalCard look="alert" title={text(refusal()[0])} text={text(refusal()[1])} onClose={stopAsking}>
            {(close) => <PushButton onPress={close}>{text('generic.ok')}</PushButton>}
          </ModalCard>
        </Portal>
      )}
    </Show>
  );
  return (
    <Show when={props.isInside}>
      <button class={styles['deletion']} type="button" onClick={() => setIsAsking(true)}>
        <ArtIcon name="delete-room" title="" />
        <span>{text('navigator.roomsettings.delete')}</span>
      </button>
      <Show when={isAsking()}>
        <Question />
      </Show>
    </Show>
  );
};
