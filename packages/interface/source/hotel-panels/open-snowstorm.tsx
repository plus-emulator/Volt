import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import { PanelCall } from '../panel/panel-call.ts';
import type { PanelOpening } from '../panel-names.ts';

const SnowstormPanel = lazy(() => import('../snowstorm-panel/snowstorm-panel.tsx'), { export: 'SnowstormPanel' });

interface OpenSnowstormProps {
  readonly controls: Pick<
    HotelControls,
    'catalogue' | 'groups' | 'links' | 'locateImage' | 'player' | 'profile' | 'purse' | 'snowstorm'
  >;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenSnowstorm = (props: OpenSnowstormProps) => {
  const hasLobby = followSource(props.controls.snowstorm.snowstorm, ({ lobby }) => lobby !== undefined);
  return (
    <PanelCall value={() => props.opening}>
      <LoadedPanel when={props.opening !== undefined || hasLobby()}>
        <SnowstormPanel controls={props.controls} onClose={props.onClose} />
      </LoadedPanel>
    </PanelCall>
  );
};
