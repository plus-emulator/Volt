import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';

const CreatorPanel = lazy(() => import('../navigator-panel/creator-panel.tsx'), { export: 'CreatorPanel' });

export const OpenCreator = (props: { readonly controls: NavigatorControls }) => {
  const isCreating = followSource(props.controls.navigator, (navigator) => navigator.isCreating);
  return (
    <LoadedPanel when={isCreating()}>
      <CreatorPanel controls={props.controls} />
    </LoadedPanel>
  );
};
