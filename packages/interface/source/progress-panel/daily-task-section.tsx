import type { DailyTask } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { DailyTaskCard } from '../daily-task-card/daily-task-card.tsx';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';

const DAILY_TASK_RULES: WindowRules = { size: [428, 'auto'], place: ['center', 20] };

const describeDay = ({ endsAt, isBonus }: DailyTask): string | undefined => {
  if (endsAt === undefined) return 'From an earlier day';
  return isBonus ? 'Bonus task' : undefined;
};

export const DailyTaskSection = (props: SectionProps) => {
  const { commands, loadDescriber, locateImage, player, progress } = props.controls;
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const tasks = followSource(progress, ({ dailyTasks }) => dailyTasks);
  const describer = createMemo(() => loadDescriber());
  const text = useWindowTexts();
  const listed = () => [...tasks().values()];
  const describe = ({ code }: DailyTask) => describer()(`dailytask.${code}`);
  return (
    <SectionWindow title={text('dailytasks.title')} rules={DAILY_TASK_RULES} onClose={props.onClose}>
      <div class={styles['rows']}>
        <For each={listed()} keyed={({ id }) => id} fallback={<p>{text('dailytasks.no_tasks')}</p>}>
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
      <p class={styles['hint']}>{text(isClubMember() ? 'hc.has.double_duckets.info' : 'hc.get.double_duckets.info')}</p>
    </SectionWindow>
  );
};
