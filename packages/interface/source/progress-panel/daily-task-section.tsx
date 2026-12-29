import type { DailyTask } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { describeTimeUntil } from '../describe-time.ts';
import { followSource } from '../follow-source.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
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
  const describeText = (task: DailyTask): string => {
    const { hint, text } = describe(task);
    return `${text} ${hint}`;
  };
  const nextDay = () => listed().find(({ endsAt }) => endsAt !== undefined)?.endsAt;
  return (
    <>
      <Show when={nextDay()}>{(endsAt) => <p>New tasks {describeTimeUntil(endsAt())}.</p>}</Show>
      <div class={styles['rows']}>
        <For each={listed()} keyed={({ id }) => id} fallback={<p>There are no daily tasks today.</p>}>
          {(task) => (
            <ProgressRow
              iconUrl={locateImage(`dailytasks/${task().code}${task().imageVersion}.png`)}
              title={describe(task()).title}
              text={describeText(task())}
              note={describeDay(task())}
              bar={<ProgressBar label={describe(task()).title} progress={task().progress} goal={task().goal} />}
            >
              <RewardOffer
                rewards={task().rewards}
                status={task().rewardStatus}
                controls={props.controls}
                onClaim={() => commands.claimDailyTask(task().id)}
              />
            </ProgressRow>
          )}
        </For>
      </div>
      <p class={styles['hint']}>Club members get twice the duckets.</p>
    </>
  );
};
