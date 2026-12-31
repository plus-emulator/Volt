import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './waiting-report-panel.module.css';

interface WaitingReportPanelProps {
  readonly text: string;
  readonly onKeep: () => void;
  readonly onWithdraw: () => void;
}

const WAITING_REPORT_RULES: WindowRules = { size: [369, 'auto'], place: 'center', dragArea: 'title' };

export const WaitingReportPanel = (props: WaitingReportPanelProps) => {
  const text = useWindowTexts();
  loadPanelArt('help');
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
          <LookButton look="etched" onPress={props.onKeep}>
            {text('help.emergency.pending.button.keep')}
          </LookButton>

          <LookButton look="etched" onPress={props.onWithdraw}>
            {text('help.emergency.pending.button.discard')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
