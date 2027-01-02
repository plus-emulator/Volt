import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ResolutionWindowsProps } from '../resolution-panel/resolution-windows.tsx';

const ResolutionWindows = lazy(() => import('../resolution-panel/resolution-windows.tsx'), {
  export: 'ResolutionWindows',
});

export const OpenResolutions = (props: ResolutionWindowsProps) => {
  const isNeeded = followSource(
    props.controls.campaigns.resolutions,
    ({ completedBadgeCode, opened }) => completedBadgeCode !== undefined || opened !== undefined,
  );
  return (
    <LoadedPanel when={isNeeded()}>
      <ResolutionWindows controls={props.controls} />
    </LoadedPanel>
  );
};
