import type { DailyTask } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { DailyTaskCard } from './daily-task-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './daily-task-list.module.css';

interface DailyTaskListProps {
  readonly tasks: readonly DailyTask[];
  readonly controls: Pick<HotelControls, 'locateImage' | 'progress'>;
}

export const DailyTaskList = (props: DailyTaskListProps) => {
  const { locateImage } = props.controls;
  const { commands, loadDescriber } = props.controls.progress;
  const describer = createMemo(() => loadDescriber());
  const text = useWindowTexts();
  const describe = ({ code }: DailyTask) => describer()(`dailytask.${code}`);
  return (
    <div class={styles['list']}>
      <For
        each={props.tasks}
        keyed={({ id }) => id}
        fallback={<p class={styles['empty']}>{text('dailytasks.no_tasks')}</p>}
      >
        {(task) => (
          <DailyTaskCard
            task={task()}
            iconUrl={locateImage(`dailytasks/${task().code}${task().imageVersion}.png`)}
            title={describe(task()).title}
            text={describe(task()).text}
            hint={describe(task()).hint}
            controls={props.controls.progress}
            onClaim={() => commands.claimDailyTask(task().id)}
          />
        )}
      </For>
    </div>
  );
};
