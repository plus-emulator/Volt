import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const ContentPanel = lazy(() => import('../content-panel/content-panel.tsx'), { export: 'ContentPanel' });

interface ShownContentProps {
  readonly controls: RoomControls;
  readonly canBuild: boolean;
}

export const ShownContent = (props: ShownContentProps) => {
  const content = followSource(props.controls.contents.contents, ({ shown }) => shown);
  return (
    <LoadedPanel>
      <Show when={content()}>
        {(shown) => <ContentPanel content={shown()} controls={props.controls} canBuild={props.canBuild} />}
      </Show>
    </LoadedPanel>
  );
};
