import type { SentReport } from '@volt/world';
import { Show } from 'solid-js';
import { describeDay } from '../describe-date.ts';
import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './own-reports.module.css';

interface ReportStatusProps {
  readonly report: SentReport;
  readonly helpUrl: string | undefined;
  readonly links: LinkControls;
  readonly onAppeal: () => void;
}

const UNDECIDED = '-';

const writeDay = (moment: number | undefined): string =>
  moment === undefined ? UNDECIDED : describeDay(new Date(moment));

const nameOutcome = ({ decidedAt, hasAction }: SentReport): WindowTextKey => {
  if (decidedAt === undefined) return 'report.status.info.sanction_pending';
  return hasAction ? 'report.status.info.action' : 'report.status.info.no_action';
};

const nameExplanation = ({ appealState, hasAction, isDecidedByMachine }: SentReport): WindowTextKey => {
  if (appealState === 'accepted') return 'report.status.info.appeal.action';
  if (appealState === 'rejected') return 'report.status.info.appeal.no_action';
  const decider = isDecidedByMachine ? 'auto_moderated' : 'manually_moderated';
  return `report.status.info.${decider}.${hasAction ? 'action' : 'no_action'}`;
};

const canAppeal = ({ appealState, decidedAt, hasAction }: SentReport): boolean =>
  appealState === 'none' && decidedAt !== undefined && !hasAction;

export const ReportStatus = (props: ReportStatusProps) => {
  const readText = useWindowTexts();
  const isAppealed = () => props.report.appealState !== 'none';
  const sentAt = () => (isAppealed() ? props.report.appealedAt : props.report.sentAt);
  const decidedAt = () => (isAppealed() ? props.report.appealDecidedAt : props.report.decidedAt);
  return (
    <div class={styles['status']}>
      <h4>{readText('report.status.info.title')}</h4>
      <p class={styles['date']}>
        <b>{readText(isAppealed() ? 'report.status.info.appealed' : 'report.status.info.reported')}</b>{' '}
        {writeDay(sentAt())}
      </p>
      <p class={styles['date']}>
        <b>{readText('report.status.info.decision')}</b> {writeDay(decidedAt())}
      </p>
      <b class={styles['outcome']}>{readText(nameOutcome(props.report))}</b>
      <Show when={props.report.decidedAt !== undefined}>
        <p class={styles['explanation']}>{readText(nameExplanation(props.report))}</p>
      </Show>
      <Show when={props.report.hasAction && props.helpUrl}>
        {(url) => (
          <p class={styles['explanation']}>
            <LinkedText markup={readText('report.status.info.sanction_help', { url: url() })} links={props.links} />
          </p>
        )}
      </Show>
      <PushButton isDisabled={!canAppeal(props.report)} onPress={props.onAppeal}>
        {readText('report.status.button.appeal')}
      </PushButton>
    </div>
  );
};
