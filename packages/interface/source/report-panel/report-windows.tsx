import { Show } from 'solid-js';
import { BullyReportAnswer } from '../bully-report/bully-report-answer.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { WaitingReportPanel } from '../waiting-report/waiting-report-panel.tsx';
import { ReportPanel } from './report-panel.tsx';

interface ReportWindowsProps {
  readonly people: PeopleControls;
}

export const ReportWindows = (props: ReportWindowsProps) => {
  const { commands, reports } = props.people.safety;
  const subject = followSource(reports, (shown) => shown.subject);
  const openAnswer = followSource(reports, (shown) => shown.answer?.outcome);
  const waitingText = followSource(reports, (shown) => shown.waitingText);
  const shownWaitingText = () => (openAnswer() === 'waiting' || subject() ? waitingText() : undefined);
  const newSubject = () => (waitingText() === undefined ? subject() : undefined);
  const keep = (): void => {
    reports.dismissAnswer();
    reports.close();
  };
  const bullyReportOutcome = () => {
    const shown = openAnswer();
    return shown === 'waiting' ? undefined : shown;
  };
  return (
    <>
      <Show when={newSubject()} keyed>
        {(shown) => <ReportPanel subject={shown} people={props.people} />}
      </Show>
      <Show when={shownWaitingText()}>
        {(text) => <WaitingReportPanel text={text()} onKeep={keep} onWithdraw={commands.withdrawReport} />}
      </Show>
      <Show when={bullyReportOutcome()}>
        {(outcome) => <BullyReportAnswer outcome={outcome()} onClose={reports.dismissAnswer} />}
      </Show>
    </>
  );
};
