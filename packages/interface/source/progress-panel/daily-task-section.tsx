import type { DailyTask } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { DailyTaskCard } from '../daily-task-card/daily-task-card.tsx';
import { describeTimeUntil } from '../describe-time.ts';
import { followSource } from '../follow-source.ts';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';

const describeDay = ({ endsAt, isBonus }: DailyTask): string | undefined => {
  if (endsAt === undefined) return 'From an earlier day';
  return isBonus ? 'Bonus task' : undefined;
};

export const DailyTaskSection = (props: SectionProps) => {
  const { commands, loadDescriber, locateImage, progress } = props.controls;
  const tasks = followSource(progress, ({ dailyTasks }) => dailyTasks);
  const describer = createMemo(() => loadDescriber());
  const listed = () => [...tasks().values()];
  const describe = ({ code }: DailyTask) => describer()(`dailytask.${code}`);
  const nextDay = () => listed().find(({ endsAt }) => endsAt !== undefined)?.endsAt;
  return (
    <>
      <Show when={nextDay()}>{(endsAt) => <p>New tasks {describeTimeUntil(endsAt())}.</p>}</Show>
      <div class={styles['rows']}>
        <For each={listed()} keyed={({ id }) => id} fallback={<p>There are no daily tasks today.</p>}>
          {(task) => (
            <DailyTaskCard
              task={task()}
              iconUrl={locateImage(`dailytasks/${task().code}${task().imageVersion}.png`)}
              title={describe(task()).title}
              text={describe(task()).text}
              hint={describe(task()).hint}
              note={describeDay(task())}
              controls={props.controls}
              onClaim={() => commands.claimDailyTask(task().id)}
            />
          )}
        </For>
      </div>
      <p class={styles['hint']}>Club members get twice the duckets.</p>
    </>
  );
};
