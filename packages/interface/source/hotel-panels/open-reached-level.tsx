import { lazy } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ProgressControls } from '../progress-controls.ts';

const ReachedLevelWindow = lazy(() => import('../reached-level/reached-level-window.tsx'), {
  export: 'ReachedLevelWindow',
});

interface OpenReachedLevelProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

export const OpenReachedLevel = (props: OpenReachedLevelProps) => {
  const reached = followSource(props.controls.progress, ({ reachedLevel }) => reachedLevel);
  return (
    <LoadedPanel when={hideDismissed(reached())}>
      {(level) => <ReachedLevelWindow reached={level()} controls={props.controls} links={props.links} />}
    </LoadedPanel>
  );
};
