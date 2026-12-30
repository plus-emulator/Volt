import { For } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './daily-messages-panel.module.css';

interface DailyMessagesPanelProps {
  readonly texts: readonly string[];
  readonly onClose: () => void;
}

export const DailyMessagesPanel = (props: DailyMessagesPanelProps) => (
  <Panel title="Messages of the day" rules={{ place: 'center' }} onClose={props.onClose}>
    <div class={styles['messages']}>
      <ul class={styles['list']}>
        <For each={props.texts}>{(text) => <li>{text}</li>}</For>
      </ul>
      <PushButton onPress={props.onClose}>OK</PushButton>
    </div>
  </Panel>
);
