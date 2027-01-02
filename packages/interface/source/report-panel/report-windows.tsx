import { Show } from 'solid-js';
import { BullyReportAnswer } from '../bully-report/bully-report-answer.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { WaitingReportPanel } from '../waiting-report/waiting-report-panel.tsx';
import { ReportPanel } from './report-panel.tsx';

interface ReportWindowsProps {
  readonly controls: Pick<HotelControls, 'friends' | 'openPanel' | 'player' | 'room' | 'safety'>;
}

export const ReportWindows = (props: ReportWindowsProps) => {
  const { commands, reports, reportWindow } = props.controls.safety;
  const readText = useWindowTexts();
  const openAnswer = followSource(reports, (shown) => shown.answer?.outcome);
  const waitingText = followSource(reports, (shown) => shown.waitingText);
  const shownWaitingText = () => (openAnswer() === 'waiting' || reportWindow.subject() ? waitingText() : undefined);
  const newSubject = () => (waitingText() === undefined ? reportWindow.subject() : undefined);
  const keep = (): void => {
    commands.dismissAnswer();
    reportWindow.close();
  };
  const bullyReportOutcome = () => {
    const shown = openAnswer();
    return shown === 'waiting' || shown === 'undecided' ? undefined : shown;
  };
  return (
    <>
      <Show when={newSubject()} keyed>
        {(shown) => <ReportPanel subject={shown} controls={props.controls} />}
      </Show>
      <Show when={shownWaitingText() !== undefined}>
        <WaitingReportPanel text={shownWaitingText() ?? ''} onKeep={keep} onWithdraw={commands.withdrawReport} />
      </Show>
      <Show when={openAnswer() === 'undecided'}>
        <PlainAlert
          title={readText('guide.bully.request.error.not_enough_guardians.title')}
          text={readText('guide.bully.request.error.not_enough_guardians.message')}
          onClose={commands.dismissAnswer}
        />
      </Show>
      <Show when={bullyReportOutcome()}>
        {(outcome) => <BullyReportAnswer outcome={outcome()} onClose={commands.dismissAnswer} />}
      </Show>
    </>
  );
};
