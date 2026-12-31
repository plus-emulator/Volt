import type { SentReport } from '@volt/world';
import { Show } from 'solid-js';
import { describeDay } from '../describe-time.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './own-reports.module.css';

interface ReportStatusProps {
  readonly report: SentReport;
}

const UNDECIDED = '-';

export const ReportStatus = (props: ReportStatusProps) => {
  const readText = useWindowTexts();
  const decision = () => props.report.decision;
  const hasAction = () => decision()?.verdict === 'resolved';
  const decidedOn = () => {
    const decided = decision();
    return decided ? describeDay(new Date(decided.decidedAt)) : UNDECIDED;
  };
  const outcome = () => {
    if (!decision()) return readText('report.status.info.sanction_pending');
    return readText(hasAction() ? 'report.status.info.action' : 'report.status.info.no_action');
  };
  return (
    <div class={styles['status']}>
      <h4>{readText('report.status.info.title')}</h4>
      <p class={styles['date']}>
        <b>{readText('report.status.info.reported')}</b> {describeDay(new Date(props.report.sentAt))}
      </p>
      <p class={styles['date']}>
        <b>{readText('report.status.info.decision')}</b> {decidedOn()}
      </p>
      <b class={styles['outcome']}>{outcome()}</b>
      <Show when={hasAction()}>
        <p class={styles['explanation']}>{readText('report.status.info.manually_moderated.action')}</p>
      </Show>
      <PushButton isDisabled onPress={() => undefined}>
        {readText('report.status.button.appeal')}
      </PushButton>
    </div>
  );
};
