import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RunningSearch } from './follow-room-search.ts';
import type { NavigatorPanelProps } from './navigator-panel.tsx';
import { RoomCreator } from './room-creator.tsx';
import { RoomSearch } from './room-search.tsx';

interface NavigatorPageProps extends NavigatorPanelProps {
  readonly running: RunningSearch;
}

export const NavigatorPage = (props: NavigatorPageProps) => {
  const { navigator } = props.controls;
  const isCreating = followSource(navigator, (source) => source.isCreating);
  return (
    <Show
      when={isCreating()}
      fallback={
        <RoomSearch
          controls={props.controls}
          running={props.running}
          onCreate={props.controls.startCreating}
          onClose={props.onClose}
        />
      }
    >
      <RoomCreator controls={props.controls} onCancel={navigator.stopCreating} />
    </Show>
  );
};
