import { For } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './doorbell-panel.module.css';

interface DoorbellPanelProps {
  readonly visitors: readonly string[];
  readonly onAnswer: (playerName: string, isWelcome: boolean) => void;
  readonly onClose: () => void;
}

export const DoorbellPanel = (props: DoorbellPanelProps) => {
  loadPanelArt('doorbell');
  loadPanelArt('plain-scrollbar');
  const readText = useWindowTexts();
  return (
    <Panel title={readText('widgets.doorbell.title')} onClose={props.onClose}>
      <div class={styles['doorbell']}>
        <p class={styles['text']}>{readText('widgets.doorbell.info')}</p>
        <ul class={[styles['visitors'], scrollStyles['plain']]}>
          <For each={props.visitors}>
            {(playerName) => (
              <li class={styles['visitor']}>
                <span class={styles['name']} title={playerName}>
                  {playerName}
                </span>
                <ArtButton
                  icon="visitor-accept"
                  title="✓"
                  label={`Let ${playerName} in`}
                  onPress={() => props.onAnswer(playerName, true)}
                />
                <ArtButton
                  icon="visitor-refuse"
                  title="✗"
                  label={`Refuse ${playerName}`}
                  onPress={() => props.onAnswer(playerName, false)}
                />
              </li>
            )}
          </For>
        </ul>
      </div>
    </Panel>
  );
};
