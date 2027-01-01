import { lazy, Show } from 'solid-js';
import { isInNamedPanels } from './is-in-named-panels.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomPanelsProps } from './room-panels.tsx';
import { OpenChoosers } from './open-choosers.tsx';
import { OpenQuiz } from './open-quiz.tsx';
import { OpenSnowstorm } from './open-snowstorm.tsx';
import { OpenWarehouse } from './open-warehouse.tsx';

const NamedPanels = lazy(() => import('./named-panels.tsx'), { export: 'NamedPanels' });

export const OpenNamedPanels = (props: RoomPanelsProps) => (
  <>
    <OpenQuiz controls={props.controls.safety} />
    <OpenSnowstorm
      controls={props.controls.snowstorm}
      opening={props.openPanels.get('snowstorm')}
      onClose={() => {
        if (props.openPanels.has('snowstorm')) props.onToggle('snowstorm');
      }}
    />
    <OpenWarehouse controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <Show when={props.visit.phase === 'inside'}>
      <OpenChoosers controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    </Show>
    <LoadedPanel when={[...props.openPanels.keys()].some(isInNamedPanels)}>
      <NamedPanels {...props} />
    </LoadedPanel>
  </>
);
