import type { RoomVisit } from '@volt/world';
import { lazy } from 'solid-js';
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
  const navigatorRefusal = followSource(props.navigation.navigator, (navigator) => navigator.refusal);
  const isStopped = () => props.visit.phase === 'waitingAtDoor' || props.visit.refusal !== undefined;
  return (
    <LoadedPanel when={navigatorRefusal() || lockedRoom() || isStopped()}>
      <EntryPanel
        lockedRoom={lockedRoom()}
        navigatorRefusal={navigatorRefusal()}
        navigation={props.navigation}
        visit={props.visit}
      />
    </LoadedPanel>
  );
};
