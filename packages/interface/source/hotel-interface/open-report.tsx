import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

const ReportWindows = lazy(() => import('../report-panel/report-windows.tsx'), { export: 'ReportWindows' });

export const OpenReport = (props: PeopleControls) => {
  const hasAnswer = followSource(props.safety.reports, ({ answer }) => answer !== undefined);
  return (
    <LoadedPanel when={props.safety.reportWindow.subject() !== undefined || hasAnswer()}>
      <ReportWindows people={props} />
    </LoadedPanel>
  );
};
