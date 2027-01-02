import { lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { DutyWatch } from './duty-watch.tsx';

const GuideWindows = lazy(() => import('../guide-windows/guide-windows.tsx'), { export: 'GuideWindows' });

export const OpenGuides = (props: { readonly controls: Pick<HotelControls, 'guides' | 'player' | 'profile'> }) => {
  const { helpDesk, windows } = props.controls.guides;
  const hasCase = followSource(helpDesk, ({ pendingCase, stage }) => pendingCase !== undefined || stage !== undefined);
  const isOnDuty = followSource(helpDesk, ({ duty }) => duty?.isOnDuty === true);
  return (
    <>
      <LoadedPanel when={hasCase() || windows.draft() !== undefined}>
        <GuideWindows controls={props.controls} />
      </LoadedPanel>
      <Show when={isOnDuty()}>
        <DutyWatch commands={props.controls.guides.commands} duties={windows.duties()} />
      </Show>
    </>
  );
};
