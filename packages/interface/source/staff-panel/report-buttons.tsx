import type { ReportVerdict, StaffReport } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { describeNextSanction } from './describe-next-sanction.ts';
import { followStaffAnswer } from './follow-staff-answer.ts';
import { findNextReport } from './report-browser.tsx';
import styles from './report-handler.module.css';
import type { StaffWindowProps } from './staff-window-props.ts';
import { TopicField } from './topic-field.tsx';

interface ReportButtonsProps extends StaffWindowProps {
  readonly report: StaffReport;
}

const createReportClosing = (props: ReportButtonsProps) => {
  const { commands, desk, windows } = props.controls.staff;
  const reportId = props.report.id;
  const [isOpeningNext, setIsOpeningNext] = createSignal(true);
  const [topicId, setTopicId] = createSignal(() => props.report.topicId);
  const openNext = (): void => {
    const next = findNextReport(desk.reportsById.values());
    if (!next || !isOpeningNext()) return;
    commands.takeReport(next.id);
    windows.open({ kind: 'report', id: next.id });
  };
  onSettled(() => commands.requestNextSanction({ reportId }, props.report.topicId));
  return {
    chooseTopic: (chosenId: number): void => {
      setTopicId(chosenId);
      commands.requestNextSanction({ reportId }, chosenId);
    },
    close: (verdict: ReportVerdict): void => {
      commands.closeReport(reportId, verdict);
      openNext();
    },
    closeWithSanction: (): void => {
      commands.closeReportWithSanction(reportId, topicId());
      openNext();
    },
    isOpeningNext,
    nextSanction: followStaffAnswer(desk, 'reportSanction', reportId).nextSanction,
    release: () => commands.releaseReports([reportId]),
    setIsOpeningNext,
    topicId,
  };
};

export const ReportButtons = (props: ReportButtonsProps) => {
  const closing = createReportClosing(props);
  return (
    <div class={styles['buttons']}>
      <span class={styles['useless']} data-part="danger">
        <PushButton onPress={() => closing.close('useless')}>Close as useless</PushButton>
      </span>
      <span class={styles['topic']}>
        <TopicField controls={props.controls} topicId={closing.topicId()} onChange={closing.chooseTopic} />
      </span>
      <Show when={props.report.reported}>
        <span class={styles['sanction']}>
          <PushButton onPress={closing.closeWithSanction}>Default Sanction</PushButton>
          <Show when={closing.nextSanction()}>{(next) => `(${describeNextSanction(next())})`}</Show>
        </span>
      </Show>
      <span class={styles['resolved']}>
        <PushButton onPress={() => closing.close('resolved')}>Close as resolved</PushButton>
      </span>
      <span class={styles['release']}>
        <PushButton onPress={closing.release}>Release</PushButton>
      </span>
      <span class={styles['next']}>
        <CheckField
          title="Automatically open next issue"
          isChecked={closing.isOpeningNext()}
          onChange={closing.setIsOpeningNext}
        />
      </span>
    </div>
  );
};
