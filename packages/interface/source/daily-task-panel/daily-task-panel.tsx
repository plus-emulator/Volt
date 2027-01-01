import type { DailyTask } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { createClock } from '../create-clock.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { measureAge } from '../measure-age.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubNote } from '../club-note/club-note.tsx';
import { DailyTaskList } from './daily-task-list.tsx';
import styles from './daily-task-panel.module.css';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';
import { UnclaimedTasks } from './unclaimed-tasks.tsx';

const NARROW_RULES: WindowRules = { size: [428, 'auto'], place: [43, 37], margins: [38, 13, 5] };
const WIDE_RULES: WindowRules = { ...NARROW_RULES, size: [452, 'auto'] };
const MOST_VISIBLE_TASKS = 4;
const FEWEST_UNITS = 3;

const putBonusLast = (tasks: readonly DailyTask[]): readonly DailyTask[] =>
  tasks.toSorted((left, right) => Number(left.isBonus) - Number(right.isBonus));

export const DailyTaskPanel = (props: ProgressPanelProps) => {
  const { player } = props.controls;
  const { commands, progress } = props.controls.progress;
  const tasks = followSource(progress, ({ dailyTasks }) => dailyTasks);
  const text = useWindowTexts();
  const now = createClock(MILLISECONDS_PER_SECOND);
  const [isShowingUnclaimed, setIsShowingUnclaimed] = createSignal(false);
  const current = createMemo(() => putBonusLast([...tasks().values()].filter(({ endsAt }) => endsAt !== undefined)));
  const unclaimed = createMemo(() => [...tasks().values()].filter(({ endsAt }) => endsAt === undefined));
  const refreshesAt = createMemo(() => Math.max(0, ...current().map(({ endsAt = 0 }) => endsAt)));
  const isOutdated = createMemo(() => refreshesAt() < now());
  const describeTitle = (): string => {
    const secondsLeft = (refreshesAt() - now()) / MILLISECONDS_PER_SECOND;
    if (secondsLeft <= 0) return text('dailytasks.title');
    const { amount, unit } = measureAge(secondsLeft, FEWEST_UNITS);
    const time = text(`friendlytime.${unit}`, { amount });
    return `${text('dailytasks.title')} - ${text('dailytasks.refreshes', { time })}`;
  };
  createEffect(isOutdated, (mustRefresh) => {
    if (mustRefresh) commands.requestDailyTasks();
  });
  return (
    <ProgressWindow
      title={describeTitle()}
      rules={current().length > MOST_VISIBLE_TASKS ? WIDE_RULES : NARROW_RULES}
      onClose={props.onClose}
    >
      <Show when={unclaimed().length > 0}>
        <div class={styles['unclaimed']} title={text('dailytasks.unclaimed.tooltip')}>
          <PushButton onPress={() => setIsShowingUnclaimed(true)}>{text('dailytasks.unclaimed')}</PushButton>
        </div>
      </Show>
      <div class={styles['tasks']}>
        <DailyTaskList tasks={current()} controls={props.controls} />
      </div>
      <div class={styles['note']}>
        <ClubNote player={player} links={props.controls.links} />
      </div>
      <LoadedPanel when={isShowingUnclaimed()}>
        <UnclaimedTasks tasks={unclaimed()} controls={props.controls} onClose={() => setIsShowingUnclaimed(false)} />
      </LoadedPanel>
    </ProgressWindow>
  );
};
