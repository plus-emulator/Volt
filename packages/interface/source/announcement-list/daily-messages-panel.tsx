import { For } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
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
          <LookButton look="plain" onPress={props.onClose}>
            {readText('generic.ok')}
          </LookButton>
        </div>
      </Panel>
    </div>
  );
};
