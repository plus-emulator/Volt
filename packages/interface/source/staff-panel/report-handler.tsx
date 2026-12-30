import type { ReportVerdict, StaffReport } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { describeTopic } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './report-handler.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { openStaffWindow } from './open-staff-window.ts';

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

const ReportParties = (props: ReportDetailsProps) => {
  const texts = createMemo(() => props.controls.safety.loadTopicTexts());
  return (
    <div class={styles['reports']}>
      <div class={styles['header']}>
        <span>Reporter</span>
        <span>Category</span>
      </div>
      <div class={styles['report']}>
        <span>{props.report.sender.name}</span>
        <span>{describeTopic(props.report.topicId, props.controls.safety.reports.topicGroups, texts())}</span>
      </div>
      <b class={styles['caption']}>Caller User Info</b>
      <PushButton onPress={() => openStaffWindow(props.controls.staff, 'player', props.report.sender.id)}>
        {props.report.sender.name}
      </PushButton>
      <b class={styles['caption']}>Messages</b>
      <p class={styles['text']}>{props.report.text}</p>
      <Show when={props.report.reported}>
        {(reported) => (
          <>
            <b class={styles['caption']}>Reported User Info</b>
            <PushButton onPress={() => openStaffWindow(props.controls.staff, 'player', reported().id)}>
              {reported().name}
            </PushButton>
          </>
        )}
      </Show>
    </div>
  );
};

const ReportButtons = (props: ReportDetailsProps) => {
  const { staff } = props.controls;
  const [isOpeningNext, setIsOpeningNext] = createSignal(false);
  const openNext = (): void => {
    const next = [...staff.desk.reportsById.values()]
      .filter(({ handler, id }) => !handler && id !== props.id)
      .toSorted((one, other) => one.sentAt - other.sentAt)[0];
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
              <ReportParties report={shown()} {...props} />
              <Show when={isOwn()}>
                <ReportButtons report={shown()} {...props} />
              </Show>
              <Show when={shown().roomId > 0 && props.controls.player.permissions.has('moderation.tickets')}>
                <span class={styles['chat']}>
                  <PushButton onPress={() => openStaffWindow(props.controls.staff, 'reportChat', props.id)}>
                    Chatlog
                  </PushButton>
                </span>
              </Show>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
