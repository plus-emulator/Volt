import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { WiredControls } from '../wired-controls.ts';

const WiredPanel = lazy(() => import('../wired-panel/wired-panel.tsx'), { export: 'WiredPanel' });

interface OpenWiredProps {
  readonly controls: WiredControls;
  readonly picking: RoomPicking;
}

export const OpenWired = (props: OpenWiredProps) => {
  const opened = followSource(props.controls.wired, (wired) => wired.opened);
  return (
    <LoadedPanel>
      <Show when={opened()} keyed>
        {(box) => <WiredPanel box={box} controls={props.controls} picking={props.picking} />}
      </Show>
    </LoadedPanel>
  );
};
