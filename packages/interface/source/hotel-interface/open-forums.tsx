import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';

const ForumsPanel = lazy(() => import('../forums-panel/forums-panel.tsx'), { export: 'ForumsPanel' });

interface OpenForumsProps extends PeopleControls {
  readonly view: RoomView;
}

export const OpenForums = (props: OpenForumsProps) => {
  const isOpen = followSource(props.groups.forums.forums, (forums) => forums.isOpen);
  return (
    <LoadedPanel>
      <Show when={isOpen()}>
        <ForumsPanel
          groups={props.groups}
          player={props.player}
          loadFigureImage={props.view.loadFigureImage}
          onOpenProfile={props.profile.open}
          onReport={props.safety.reports.start}
        />
      </Show>
    </LoadedPanel>
  );
};
