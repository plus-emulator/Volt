import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';

const SnowstormPanel = lazy(() => import('../snowstorm-panel/snowstorm-panel.tsx'), { export: 'SnowstormPanel' });

interface OpenSnowstormProps {
  readonly controls: SnowstormControls;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenSnowstorm = (props: OpenSnowstormProps) => {
  const hasLobby = followSource(props.controls.snowstorm, ({ lobby }) => lobby !== undefined);
  return (
    <LoadedPanel>
      <Show when={props.isOpen || hasLobby()}>
        <SnowstormPanel controls={props.controls} onClose={props.onClose} />
      </Show>
    </LoadedPanel>
  );
};
