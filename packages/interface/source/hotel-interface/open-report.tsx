import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

const ReportPanel = lazy(() => import('../report-panel/report-panel.tsx'), { export: 'ReportPanel' });
const WaitingReportPanel = lazy(() => import('../waiting-report/waiting-report-panel.tsx'), {
  export: 'WaitingReportPanel',
});
const BullyReportAnswer = lazy(() => import('../bully-report/bully-report-answer.tsx'), {
  export: 'BullyReportAnswer',
});

export const OpenReport = (props: PeopleControls) => {
  const subject = followSource(props.safety.reports, (reports) => reports.subject);
  const shownWaitingText = followSource(props.safety.reports, (reports) =>
    reports.isWaitingShown ? reports.waitingText : undefined,
  );
  const bullyReportOutcome = followSource(props.safety.reports, (reports) => reports.bullyReportOutcome);
  return (
    <>
      <LoadedPanel when={subject()} isKeyed>
        {(shown) => <ReportPanel subject={shown()} people={props} />}
      </LoadedPanel>
      <LoadedPanel when={shownWaitingText()}>
        {(text) => (
          <WaitingReportPanel
            text={text()}
            onKeep={props.safety.reports.hideWaiting}
            onWithdraw={props.safety.commands.withdrawReport}
          />
        )}
      </LoadedPanel>
      <LoadedPanel when={bullyReportOutcome()}>
        {(outcome) => (
          <BullyReportAnswer outcome={outcome()} onClose={props.safety.reports.dismissBullyReportOutcome} />
        )}
      </LoadedPanel>
    </>
  );
};
