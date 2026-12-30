import { For } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './daily-messages-panel.module.css';

interface DailyMessagesPanelProps {
  readonly texts: readonly string[];
  readonly onClose: () => void;
}

const MESSAGES_RULES: WindowRules = { size: [436, 227], place: 'center', dragArea: 'window' };

export const DailyMessagesPanel = (props: DailyMessagesPanelProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['place']}>
      <Panel title={readText('notifications.motd.title')} frame="black" rules={MESSAGES_RULES} onClose={props.onClose}>
        <div class={styles['messages']}>
          <ul class={styles['list']}>
            <For each={props.texts}>{(text) => <li>{text}</li>}</For>
          </ul>
          <PushButton onPress={props.onClose}>{readText('generic.ok')}</PushButton>
        </div>
      </Panel>
    </div>
  );
};
