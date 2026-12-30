import type { ReportAnswer } from '@volt/world';
import { createSignal, Show } from 'solid-js';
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
  const answer = followSource(reports, (shown) => shown.answer);
  const [closedAnswer, setClosedAnswer] = createSignal<ReportAnswer>();
  const openAnswer = () => {
    const received = answer();
    return received === closedAnswer() ? undefined : received?.outcome;
  };
  const closeAnswer = (): void => {
    setClosedAnswer(answer());
  };
  const shownWaitingText = () => (openAnswer() === 'waiting' ? reports.waitingText : undefined);
  const bullyReportOutcome = () => {
    const shown = openAnswer();
    return shown === 'waiting' ? undefined : shown;
  };
  return (
    <>
      <Show when={subject()} keyed>
        {(shown) => <ReportPanel subject={shown} people={props.people} />}
      </Show>
      <Show when={shownWaitingText()}>
        {(text) => <WaitingReportPanel text={text()} onKeep={closeAnswer} onWithdraw={commands.withdrawReport} />}
      </Show>
      <Show when={bullyReportOutcome()}>
        {(outcome) => <BullyReportAnswer outcome={outcome()} onClose={closeAnswer} />}
      </Show>
    </>
  );
};
