import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GuideWindowsProps } from '../guide-windows/guide-windows.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const GuideWindows = lazy(() => import('../guide-windows/guide-windows.tsx'), { export: 'GuideWindows' });

export const OpenGuides = (props: GuideWindowsProps) => {
  const { helpDesk, windows } = props.controls.guides;
  const isNeeded = followSource(
    helpDesk,
    ({ duty, pendingCase, stage }) => duty?.isOnDuty === true || pendingCase !== undefined || stage !== undefined,
  );
  return (
    <LoadedPanel when={isNeeded() || windows.draft() !== undefined}>
      <GuideWindows controls={props.controls} />
    </LoadedPanel>
  );
};
