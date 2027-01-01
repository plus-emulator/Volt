import type { RoomVisit } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';

const EntryPanel = lazy(() => import('../entry-panel/entry-panel.tsx'), { export: 'EntryPanel' });

interface OpenEntryPanelProps {
  readonly controls: Pick<HotelControls, 'navigator' | 'room'>;
  readonly visit: RoomVisit;
}

export const OpenEntryPanel = (props: OpenEntryPanelProps) => {
  const { lockedRoom } = props.controls.navigator.browsing;
  const isStopped = () => props.visit.phase === 'waitingAtDoor' || props.visit.refusal !== undefined;
  return (
    <LoadedPanel when={lockedRoom() || isStopped()}>
      <EntryPanel lockedRoom={lockedRoom()} controls={props.controls} visit={props.visit} />
    </LoadedPanel>
  );
};
