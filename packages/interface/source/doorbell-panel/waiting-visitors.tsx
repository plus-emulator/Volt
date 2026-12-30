import type { Room } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { DoorbellPanel } from './doorbell-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './waiting-visitors.module.css';

interface WaitingVisitorsProps {
  readonly room: Room;
  readonly visitors: readonly string[];
  readonly onAnswer: (playerName: string, isWelcome: boolean) => void;
}

export const WaitingVisitors = (props: WaitingVisitorsProps) => {
  loadPanelArt('doorbell');
  const readText = useWindowTexts();
  const [isHidden, setIsHidden] = createSignal(false);
  onCleanup(
    props.room.subscribe(({ kind }) => {
      if (kind === 'doorbell') setIsHidden(false);
    }),
  );
  return (
    <Show
      when={isHidden()}
      fallback={<DoorbellPanel visitors={props.visitors} onAnswer={props.onAnswer} onClose={() => setIsHidden(true)} />}
    >
      <div class={styles['reminder']}>
        <PushButton label="Show who is ringing the doorbell" onPress={() => setIsHidden(false)}>
          {readText('widgets.doorbell.title')} ({props.visitors.length})
        </PushButton>
      </div>
    </Show>
  );
};
