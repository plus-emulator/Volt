import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

const ReportWindows = lazy(() => import('../report-panel/report-windows.tsx'), { export: 'ReportWindows' });

export const OpenReport = (props: PeopleControls) => {
  const hasReportWindow = followSource(
    props.safety.reports,
    ({ answer, subject }) => (subject ?? answer) !== undefined,
  );
  return (
    <LoadedPanel when={hasReportWindow()}>
      <ReportWindows people={props} />
    </LoadedPanel>
  );
};
