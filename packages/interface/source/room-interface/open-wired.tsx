import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const WiredPanel = lazy(() => import('../wired-panel/wired-panel.tsx'), { export: 'WiredPanel' });

interface OpenWiredProps {
  readonly controls: RoomControls;
}

export const OpenWired = (props: OpenWiredProps) => {
  const opened = followSource(props.controls.wired.wired, (wired) => wired.opened);
  return (
    <LoadedPanel when={opened()} isKeyed>
      {(box) => <WiredPanel box={box()} controls={props.controls} />}
    </LoadedPanel>
  );
};
