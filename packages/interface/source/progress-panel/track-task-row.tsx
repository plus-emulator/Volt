import type { TrackTask } from '@volt/world';
import { Show } from 'solid-js';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';

interface TrackTaskRowProps {
  readonly task: TrackTask;
  readonly description: ProgressText;
  readonly isLocked: boolean;
}

export const TrackTaskRow = (props: TrackTaskRowProps) => {
  const nextLevel = () => props.task.levels.find(({ goal }) => goal > props.task.progress);
  return (
    <ProgressRow
      title={props.description.title}
      text={props.description.text}
      note={props.isLocked ? 'Only with premium' : undefined}
      bar={
        <Show when={nextLevel()}>
          {(level) => (
            <ProgressBar label={props.description.title} progress={props.task.progress} goal={level().goal} />
          )}
        </Show>
      }
    >
      <Show when={nextLevel()} fallback="✓ Done">
        {(level) => <b>+{level().trackPoints} points</b>}
      </Show>
    </ProgressRow>
  );
};
