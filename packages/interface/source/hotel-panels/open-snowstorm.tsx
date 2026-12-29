import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import { PanelCall } from '../panel/panel-call.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { PanelOpening } from './panel-names.ts';

const SnowstormPanel = lazy(() => import('../snowstorm-panel/snowstorm-panel.tsx'), { export: 'SnowstormPanel' });

interface OpenSnowstormProps {
  readonly controls: SnowstormControls;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenSnowstorm = (props: OpenSnowstormProps) => {
  const hasLobby = followSource(props.controls.snowstorm, ({ lobby }) => lobby !== undefined);
  return (
    <PanelCall value={() => props.opening}>
      <LoadedPanel>
        <Show when={props.opening !== undefined || hasLobby()}>
          <SnowstormPanel controls={props.controls} onClose={props.onClose} />
        </Show>
      </LoadedPanel>
    </PanelCall>
  );
};
