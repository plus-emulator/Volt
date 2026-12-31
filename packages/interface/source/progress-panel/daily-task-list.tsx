import type { DailyTask } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { DailyTaskCard } from '../daily-task-card/daily-task-card.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './daily-task-list.module.css';

interface DailyTaskListProps {
  readonly tasks: readonly DailyTask[];
  readonly controls: ProgressControls;
}

export const DailyTaskList = (props: DailyTaskListProps) => {
  const { commands, loadDescriber, locateImage } = props.controls;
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
            controls={props.controls}
            onClaim={() => commands.claimDailyTask(task().id)}
          />
        )}
      </For>
    </div>
  );
};
