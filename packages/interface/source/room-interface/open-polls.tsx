import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { ShownPollsProps } from '../shown-polls/shown-polls.tsx';

const ShownPolls = lazy(() => import('../shown-polls/shown-polls.tsx'), { export: 'ShownPolls' });

export const OpenPolls = (props: ShownPollsProps) => {
  const hasPoll = followSource(props.polls.roomPolls, (source) => source.hasPoll);
  return (
    <LoadedPanel>
      <Show when={hasPoll()}>
        <ShownPolls {...props} />
      </Show>
    </LoadedPanel>
  );
};
