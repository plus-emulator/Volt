import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const ContentPanel = lazy(() => import('../content-panel/content-panel.tsx'), { export: 'ContentPanel' });

interface OpenContentProps {
  readonly controls: RoomControls;
  readonly canBuild: boolean;
}

export const OpenContent = (props: OpenContentProps) => {
  const content = followSource(props.controls.contents.contents, ({ shown }) => shown);
  return (
    <LoadedPanel when={content()}>
      {(shown) => <ContentPanel content={shown()} controls={props.controls} canBuild={props.canBuild} />}
    </LoadedPanel>
  );
};
