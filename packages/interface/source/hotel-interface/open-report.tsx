import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';

const ReportWindows = lazy(() => import('../report-panel/report-windows.tsx'), { export: 'ReportWindows' });

export const OpenReport = (props: {
  readonly controls: Pick<HotelControls, 'friends' | 'openPanel' | 'player' | 'room' | 'safety'>;
}) => {
  const hasAnswer = followSource(props.controls.safety.reports, ({ answer }) => answer !== undefined);
  return (
    <LoadedPanel when={props.controls.safety.reportWindow.subject() !== undefined || hasAnswer()}>
      <ReportWindows controls={props.controls} />
    </LoadedPanel>
  );
};
