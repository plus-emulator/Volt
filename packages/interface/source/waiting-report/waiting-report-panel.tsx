import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './waiting-report-panel.module.css';

interface WaitingReportPanelProps {
  readonly text: string;
  readonly onKeep: () => void;
  readonly onWithdraw: () => void;
}

const WAITING_REPORT_RULES: WindowRules = { size: [369, 'auto'], dragArea: 'title' };

export const WaitingReportPanel = (props: WaitingReportPanelProps) => {
  const text = useWindowTexts();
  return (
    <Panel
      title={text('help.emergency.pending.title')}
      frame="illumina"
      rules={WAITING_REPORT_RULES}
      onClose={props.onKeep}
    >
      <div class={styles['waiting']}>
        <h3 class={styles['heading']}>{text('help.emergency.pending.subtitle')}</h3>
        <p class={styles['text']}>{text('help.emergency.pending.description')}</p>
        <div class={styles['report']}>
          <b class={styles['label']}>{text('help.emergency.pending.message.title')}</b>
          <p class={styles['message']}>{props.text}</p>
        </div>
        <div class={styles['buttons']}>
          <span class={styles['keep']}>
            <PushButton onPress={props.onKeep}>{text('help.emergency.pending.button.keep')}</PushButton>
          </span>
          <span class={styles['withdraw']}>
            <PushButton onPress={props.onWithdraw}>{text('help.emergency.pending.button.discard')}</PushButton>
          </span>
        </div>
      </div>
    </Panel>
  );
};
