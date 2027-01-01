import { lazy } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const ReachedLevelWindow = lazy(() => import('../reached-level/reached-level-window.tsx'), {
  export: 'ReachedLevelWindow',
});

interface OpenReachedLevelProps {
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

export const OpenReachedLevel = (props: OpenReachedLevelProps) => {
  const reached = followSource(props.controls.progress.progress, ({ reachedLevel }) => reachedLevel);
  return (
    <LoadedPanel when={hideDismissed(reached())}>
      {(level) => <ReachedLevelWindow reached={level()} controls={props.controls} links={props.links} />}
    </LoadedPanel>
  );
};
