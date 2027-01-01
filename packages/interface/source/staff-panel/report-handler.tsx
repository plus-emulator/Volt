import type { ReportVerdict, StaffReport } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { createClock } from '../create-clock.ts';
import { describeTopic } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './report-handler.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { ChatLog } from './chat-log-window.tsx';
import { followStaffAnswer } from './follow-staff-answer.ts';
import { PlayerRecordFacts } from './player-record-window.tsx';
import { describeReportSource, listMostUrgentFirst, REPORT_CLOCK_MILLISECONDS, ReportAge } from './report-browser.tsx';

interface ReportHandlerProps extends StaffPageProps {
  readonly id: number;
}

interface ReportDetailsProps extends ReportHandlerProps {
  readonly report: StaffReport;
}

const REPORT_HANDLER_RULES: WindowRules = {
  size: [750, 650],
  place: [0, 0],
  margins: [25, 6, 7],
  resize: { height: [390] },
};

const PartyRecord = (props: StaffPageProps & { readonly id: number }) => {
  props.controls.staff.commands.inspectPlayer(props.id);
  const record = followStaffAnswer(props.controls.staff.desk, 'player', props.id).playerRecord;
  return <PlayerRecordFacts {...props} record={record()} />;
};

const ReportParties = (props: ReportDetailsProps) => {
  const texts = createMemo(() => props.controls.safety.loadTopicTexts());
  const now = createClock(REPORT_CLOCK_MILLISECONDS);
  const topic = () => describeTopic(props.report.topicId, props.controls.safety.reports.topicGroups, texts());
  return (
    <div class={styles['reports']}>
      <div class={styles['header']}>
        <span>Reporter</span>
        <span>Category</span>
        <span>Type</span>
        <span>Open</span>
      </div>
      <div class={styles['list']}>
        <div class={styles['header']}>
          <span>{props.report.sender.name}</span>
          <span title={topic()}>{topic()}</span>
          <span>{describeReportSource(props.report.sourceId)}</span>
          <span class={styles['age']}>
            <ReportAge report={props.report} now={now()} />
          </span>
        </div>
      </div>
      <b class={styles['caption']}>Caller User Info</b>
      <PartyRecord {...props} id={props.report.sender.id} />
      <b class={styles['caption']}>Messages</b>
      <div class={styles['list']}>
        <p class={styles['text']}>
          {props.report.sender.name}: {props.report.text}
        </p>
      </div>
      <Show when={props.report.reported}>
        {(reported) => (
          <>
            <b class={styles['caption']}>Reported User Info</b>
            <PartyRecord {...props} id={reported().id} />
          </>
        )}
      </Show>
    </div>
  );
};

const ReportButtons = (props: ReportDetailsProps) => {
  const { staff } = props.controls;
  const [isOpeningNext, setIsOpeningNext] = createSignal(true);
  const openNext = (): void => {
    const next = listMostUrgentFirst(staff.desk.reportsById.values()).find(
      ({ handler, id }) => !handler && id !== props.id,
    );
    if (!next) return;
    staff.commands.takeReport(next.id);
    staff.windows.open({ kind: 'report', id: next.id });
  };
  const close = (verdict: ReportVerdict): void => {
    staff.commands.closeReport(props.id, verdict);
    if (isOpeningNext()) openNext();
  };
  return (
    <div class={styles['buttons']}>
      <span class={styles['useless']}>
        <PushButton onPress={() => close('useless')}>Close as useless</PushButton>
      </span>
      <span class={styles['resolved']}>
        <PushButton onPress={() => close('resolved')}>Close as resolved</PushButton>
      </span>
      <span class={styles['release']}>
        <PushButton onPress={() => staff.commands.releaseReports([props.id])}>Release</PushButton>
      </span>
      <span class={styles['next']}>
        <CheckField title="Automatically open next issue" isChecked={isOpeningNext()} onChange={setIsOpeningNext} />
      </span>
    </div>
  );
};

const ReportChat = (props: ReportHandlerProps) => {
  props.controls.staff.commands.openReportChat(props.id);
  const log = followStaffAnswer(props.controls.staff.desk, 'reportChat', props.id).chatLog;
  return (
    <span class={styles['chat']}>
      <ChatLog {...props} log={log()} />
    </span>
  );
};

export const ReportHandler = (props: ReportHandlerProps) => {
  const report = followSource(props.controls.staff.desk, ({ reportsById }) => reportsById.get(props.id));
  const isOwn = () => report()?.handler?.id === props.controls.player.details?.id;
  return (
    <Panel
      title="Issue handling"
      frame="blue"
      rules={REPORT_HANDLER_RULES}
      onClose={() => props.controls.staff.windows.closeWindow('report', props.id)}
    >
      <div class={styles['handler']}>
        <Show when={report()}>
          {(shown) => (
            <>
              <Loading>
                <ReportParties report={shown()} {...props} />
              </Loading>
              <Show when={isOwn()}>
                <ReportButtons report={shown()} {...props} />
              </Show>
              <Show when={shown().roomId > 0 && props.controls.player.permissions.has('moderation.tickets')}>
                <ReportChat {...props} />
              </Show>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
