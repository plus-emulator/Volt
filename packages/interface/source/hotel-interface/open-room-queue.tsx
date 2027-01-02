import type { RoomVisit } from '@volt/world';
import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RoomQueueWindow = lazy(() => import('../room-queue/room-queue-window.tsx'), { export: 'RoomQueueWindow' });
const SpectatorView = lazy(() => import('../spectator-view/spectator-view.tsx'), { export: 'SpectatorView' });

interface OpenRoomQueueProps {
  readonly controls: HotelControls;
  readonly visit: RoomVisit;
}

export const OpenRoomQueue = (props: OpenRoomQueueProps) => {
  const isSpectating = () => props.visit.phase === 'spectating';
  const shownQueue = () => (isSpectating() || props.visit.phase === 'queueing' ? props.visit.queue : undefined);
  return (
    <>
      <LoadedPanel when={isSpectating()}>
        <SpectatorView controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={shownQueue()}>
        {(queue) => <RoomQueueWindow controls={props.controls} isSpectating={isSpectating()} queue={queue()} />}
      </LoadedPanel>
    </>
  );
};
