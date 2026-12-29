import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

const ReportPanel = lazy(() => import('../report-panel/report-panel.tsx'), { export: 'ReportPanel' });

export const OpenReport = (props: PeopleControls) => {
  const subject = followSource(props.safety.reports, (reports) => reports.subject);
  return (
    <LoadedPanel when={subject()} isKeyed>
      {(shown) => <ReportPanel subject={shown()} people={props} />}
    </LoadedPanel>
  );
};
