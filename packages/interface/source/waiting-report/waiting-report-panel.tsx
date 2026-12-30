import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './waiting-report-panel.module.css';

interface WaitingReportPanelProps {
  readonly text: string;
  readonly onKeep: () => void;
  readonly onWithdraw: () => void;
}

const WAITING_REPORT_RULES: WindowRules = { size: [369, 'auto'], dragArea: 'title' };

export const WaitingReportPanel = (props: WaitingReportPanelProps) => (
  <Panel title="Your call for help" frame="illumina" rules={WAITING_REPORT_RULES} onClose={props.onKeep}>
    <div class={styles['waiting']}>
      <h3 class={styles['heading']}>Your last call for help still waits.</h3>
      <p class={styles['text']}>
        The hotel staff are still looking at the last call for help that you sent. You can send a new one, but then it
        takes the place of the call that waits.
      </p>
      <div class={styles['report']}>
        <b class={styles['label']}>The call that waits:</b>
        <p class={styles['message']}>{props.text}</p>
      </div>
      <div class={styles['buttons']}>
        <span class={styles['keep']}>
          <PushButton onPress={props.onKeep}>Keep the call that waits</PushButton>
        </span>
        <span class={styles['withdraw']}>
          <PushButton onPress={props.onWithdraw}>Delete it and write a new one</PushButton>
        </span>
      </div>
    </div>
  </Panel>
);
