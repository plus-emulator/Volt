import { createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-panel.module.css';

interface RoomShortcutsProps {
  readonly roomId: number;
  readonly onOpenChatHistory: () => void;
}

export const RoomShortcuts = (props: RoomShortcutsProps) => {
  const [isCopied, setIsCopied] = createSignal(false);
  const copyLink = async (): Promise<void> => {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${props.roomId}`);
    setIsCopied(true);
  };
  return (
    <div class={styles['commands']}>
      <PushButton onPress={props.onOpenChatHistory}>Chat history</PushButton>
      <PushButton onPress={() => void copyLink()}>{isCopied() ? 'Link copied' : 'Copy a link to this room'}</PushButton>
    </div>
  );
};
