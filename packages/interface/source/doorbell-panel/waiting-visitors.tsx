import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { DoorbellPanel } from './doorbell-panel.tsx';
import styles from './waiting-visitors.module.css';

interface WaitingVisitorsProps {
  readonly visitors: readonly string[];
  readonly onAnswer: (playerName: string, isWelcome: boolean) => void;
}

export const WaitingVisitors = (props: WaitingVisitorsProps) => {
  const [hiddenVisitors, setHiddenVisitors] = createSignal<readonly string[]>([]);
  const isHidden = () => props.visitors.every((visitor) => hiddenVisitors().includes(visitor));
  return (
    <Show
      when={isHidden()}
      fallback={
        <DoorbellPanel
          visitors={props.visitors}
          onAnswer={props.onAnswer}
          onClose={() => setHiddenVisitors(props.visitors)}
        />
      }
    >
      <div class={styles['reminder']}>
        <PushButton label="Show who is ringing the doorbell" onPress={() => setHiddenVisitors([])}>
          Doorbell ({props.visitors.length})
        </PushButton>
      </div>
    </Show>
  );
};
