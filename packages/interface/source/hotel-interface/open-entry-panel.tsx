import type { RoomVisit } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';

const EntryPanel = lazy(() => import('../entry-panel/entry-panel.tsx'), { export: 'EntryPanel' });

interface OpenEntryPanelProps {
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
}

export const OpenEntryPanel = (props: OpenEntryPanelProps) => {
  const lockedRoom = followSource(props.navigation.navigator, (navigator) => navigator.lockedRoom);
  const isStopped = () => props.visit.phase === 'waitingAtDoor' || props.visit.refusal !== undefined;
  return (
    <LoadedPanel>
      <Show when={lockedRoom() || isStopped()}>
        <EntryPanel lockedRoom={lockedRoom()} navigation={props.navigation} visit={props.visit} />
      </Show>
    </LoadedPanel>
  );
};
