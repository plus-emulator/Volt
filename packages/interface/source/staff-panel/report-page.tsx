import type { ReportVerdict, StaffReport } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { Well } from '../well/well.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

interface ReportPageProps extends StaffPageProps {
  readonly id: number;
}

interface ReportDetailsProps extends StaffPageProps {
  readonly report: StaffReport;
}

const VERDICTS: readonly { readonly verdict: ReportVerdict; readonly title: string }[] = [
  { verdict: 'resolved', title: 'Close as resolved' },
  { verdict: 'useless', title: 'Close as useless' },
  { verdict: 'abusive', title: 'Close as abuse' },
];

const HandlingButtons = (props: ReportDetailsProps) => {
  const { closeReport, releaseReport, takeReport } = props.controls.staff.commands;
  const isOwn = () => props.report.handler?.id === props.controls.player.details?.id;
  return (
    <div class={styles['buttons']}>
      <Show
        when={isOwn()}
        fallback={
          <PushButton onPress={() => takeReport(props.report.id)}>
            {props.report.handler ? `Take over from ${props.report.handler.name}` : 'Take this report'}
          </PushButton>
        }
      >
        <For each={VERDICTS}>
          {({ title, verdict }) => (
            <PushButton onPress={() => closeReport(props.report.id, verdict)}>{title}</PushButton>
          )}
        </For>
        <PushButton onPress={() => releaseReport(props.report.id)}>Release</PushButton>
      </Show>
    </div>
  );
};

const ReportDetails = (props: ReportDetailsProps) => {
  const { inspectPlayer, inspectRoom, openReportChat } = props.controls.staff.commands;
  return (
    <div class={styles['page']}>
      <Well>
        <p class={styles['report']}>{props.report.text}</p>
      </Well>
      <div class={styles['buttons']}>
        <PushButton onPress={() => inspectPlayer(props.report.sender.id)}>
          Sender: {props.report.sender.name}
        </PushButton>
        <Show when={props.report.reported}>
          {(reported) => (
            <PushButton onPress={() => inspectPlayer(reported().id)}>Reported: {reported().name}</PushButton>
          )}
        </Show>
        <Show
          when={props.report.roomId > 0}
          fallback={<p class={styles['text']}>The hotel keeps the lines of a report only with a room.</p>}
        >
          <PushButton onPress={() => inspectRoom(props.report.roomId)}>Room</PushButton>
          <Show when={props.report.reported}>
            <PushButton onPress={() => openReportChat(props.report.id)}>Reported lines</PushButton>
          </Show>
        </Show>
      </div>
      <HandlingButtons {...props} />
    </div>
  );
};

export const ReportPage = (props: ReportPageProps) => {
  const report = followSource(props.controls.staff.desk, ({ reportsById }) => reportsById.get(props.id));
  return <Show when={report()}>{(shown) => <ReportDetails report={shown()} {...props} />}</Show>;
};
