import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const ContentPanel = lazy(() => import('../content-panel/content-panel.tsx'), { export: 'ContentPanel' });

interface ShownContentProps extends RoomControls {
  readonly canBuild: boolean;
}

export const ShownContent = (props: ShownContentProps) => {
  const content = followSource(props.contents.contents, ({ shown }) => shown);
  return (
    <Loading>
      <Show when={content()}>{(shown) => <ContentPanel {...props} content={shown()} />}</Show>
    </Loading>
  );
};
