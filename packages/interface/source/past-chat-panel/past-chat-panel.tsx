import type { Player } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { PastChat } from '../safety-panel/past-chat.tsx';
import styles from './past-chat-panel.module.css';

interface PastChatPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onClose: () => void;
}

export const PastChatPanel = (props: PastChatPanelProps) => (
  <Panel title="Chat history" onClose={props.onClose}>
    <div class={styles['history']}>
      <PastChat controls={props.controls} player={props.player} />
    </div>
  </Panel>
);
