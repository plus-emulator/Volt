import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GuidanceWindowsProps } from '../guidance-windows/guidance-windows.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const GuidanceWindows = lazy(() => import('../guidance-windows/guidance-windows.tsx'), { export: 'GuidanceWindows' });

export const OpenGuidance = (props: GuidanceWindowsProps) => {
  const { gifts, signpost, tips } = props.controls.newcomer;
  const hasGifts = followSource(gifts, ({ hasMissedGifts, steps }) => hasMissedGifts || steps.length > 0);
  return (
    <LoadedPanel when={hasGifts() || tips.waiting().length > 0 || signpost.landmark() !== undefined}>
      <GuidanceWindows {...props} />
    </LoadedPanel>
  );
};
