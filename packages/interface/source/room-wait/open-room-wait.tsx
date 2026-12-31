import { createSignal, lazy, onCleanup } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';

const RoomWait = lazy(() => import('./room-wait.tsx'), { export: 'RoomWait' });

export const OpenRoomWait = () => {
  const [isSlow, setIsSlow] = createSignal(false);
  const timer = setTimeout(() => setIsSlow(true), MILLISECONDS_PER_SECOND);
  onCleanup(() => clearTimeout(timer));
  return (
    <LoadedPanel when={isSlow()}>
      <RoomWait />
    </LoadedPanel>
  );
};
