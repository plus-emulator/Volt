import { For } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './doorbell-panel.module.css';

interface DoorbellPanelProps {
  readonly visitors: readonly string[];
  readonly onAnswer: (playerName: string, isWelcome: boolean) => void;
}

export const DoorbellPanel = (props: DoorbellPanelProps) => {
  const refuseAll = (): void => {
    for (const playerName of props.visitors) props.onAnswer(playerName, false);
  };
  return (
    <Panel title="Doorbell" onClose={refuseAll}>
      <div class={styles['doorbell']}>
        <p class={styles['text']}>Following users are ringing the doorbell:</p>
        <ul class={styles['visitors']}>
          <For each={props.visitors}>
            {(playerName) => (
              <li class={styles['visitor']}>
                <span class={styles['name']}>{playerName}</span>
                <PushButton
                  isMainAction
                  label={`Let ${playerName} in`}
                  onPress={() => props.onAnswer(playerName, true)}
                >
                  Let in
                </PushButton>
                <PushButton label={`Refuse ${playerName}`} onPress={() => props.onAnswer(playerName, false)}>
                  Refuse
                </PushButton>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Panel>
  );
};
