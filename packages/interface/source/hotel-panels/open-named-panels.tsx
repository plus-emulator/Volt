import { lazy, Show } from 'solid-js';
import type { WarehouseCatalogueControls } from '../catalogue-controls.ts';
import { isInNamedPanels } from './is-in-named-panels.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { NamedPanelsProps } from './named-panels.tsx';
import { OpenChoosers } from './open-choosers.tsx';
import { OpenQuiz } from './open-quiz.tsx';
import { OpenSnowstorm } from './open-snowstorm.tsx';
import { OpenWarehouse } from './open-warehouse.tsx';

const NamedPanels = lazy(() => import('./named-panels.tsx'), { export: 'NamedPanels' });

interface OpenNamedPanelsProps extends NamedPanelsProps {
  readonly snowstorm: SnowstormControls;
  readonly warehouse: WarehouseCatalogueControls;
}

export const OpenNamedPanels = (props: OpenNamedPanelsProps) => (
  <>
    <OpenQuiz controls={props.safety} />
    <OpenSnowstorm
      controls={props.snowstorm}
      opening={props.openPanels.get('snowstorm')}
      onClose={() => {
        if (props.openPanels.has('snowstorm')) props.onToggle('snowstorm');
      }}
    />
    <OpenWarehouse {...props} />
    <Show when={props.visit.phase === 'inside'}>
      <OpenChoosers {...props} />
    </Show>
    <LoadedPanel when={[...props.openPanels.keys()].some(isInNamedPanels)}>
      <NamedPanels {...props} />
    </LoadedPanel>
  </>
);
