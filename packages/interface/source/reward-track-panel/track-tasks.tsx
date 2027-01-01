import type { RewardTrack, TrackTask } from '@volt/world';
import { isTaskComplete } from './task-level.ts';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { ProgressDescriber } from '../progress-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { TaskDetails } from './task-details.tsx';
import { TrackTaskRow } from './track-task-row.tsx';
import boxStyles from './track-box.module.css';
import styles from './track-tasks.module.css';

interface TrackTasksProps {
  readonly track: RewardTrack;
  readonly describe: ProgressDescriber;
  readonly onUpgrade: () => void;
}

const TABS = {
  all_tasks: () => true,
  in_progress: (task: TrackTask) => task.progress > 0 && !isTaskComplete(task),
  completed: isTaskComplete,
};

type TaskTab = keyof typeof TABS;

const TAB_NAMES: readonly TaskTab[] = ['all_tasks', 'in_progress', 'completed'];

const TaskTabs = (props: { readonly chosen: TaskTab; readonly onChoose: (tab: TaskTab) => void }) => {
  const text = useWindowTexts();
  return (
    <div class={styles['tabs']}>
      <For each={TAB_NAMES}>
        {(name) => (
          <button
            class={[styles['tab'], name === props.chosen && boxStyles['shiny']]}
            type="button"
            aria-pressed={name === props.chosen ? 'true' : 'false'}
            onClick={() => props.onChoose(name)}
          >
            {text(`reward_track.tasks.tab.${name}`)}
          </button>
        )}
      </For>
    </div>
  );
};

const TrackTip = (props: { readonly isUpgradable: boolean; readonly onUpgrade: () => void }) => {
  const text = useWindowTexts();
  return (
    <Show
      when={props.isUpgradable}
      fallback={<p class={[boxStyles['box'], styles['tip']]}>{text('reward_track.tasks.tip')}</p>}
    >
      <p class={[boxStyles['box'], styles['tip'], styles['upgrade']]}>
        {text('reward_track.tasks.tip_upgrade')}
        <button class={[boxStyles['shiny'], styles['buy']]} type="button" onClick={() => props.onUpgrade()}>
          {text('reward_track.tasks.tip_upgrade.button')}
        </button>
      </p>
    </Show>
  );
};

export const TrackTasks = (props: TrackTasksProps) => {
  const text = useWindowTexts();
  const [tab, setTab] = createSignal<TaskTab>('all_tasks');
  const [chosenId, setChosenId] = createSignal('');
  const listed = createMemo(() => props.track.tasks.filter(TABS[tab()]));
  const chosen = createMemo(() => listed().find(({ id }) => id === chosenId()) ?? listed()[0]);
  const describeTask = (task: TrackTask) => props.describe(`reward_track.${props.track.id}.task.${task.id}`);
  const isUpgradable = () => props.track.premiumOffer !== undefined && !props.track.hasPremium;
  return (
    <div class={styles['body']}>
      <section class={[boxStyles['box'], boxStyles['plain'], styles['list']]}>
        <strong class={styles['heading']}>{text('reward_track.tasks')}</strong>
        <span class={styles['completion']}>
          {text('reward_track.tasks.progress', {
            progress: props.track.tasks.filter(isTaskComplete).length,
            total: props.track.tasks.length,
          })}
        </span>
        <TaskTabs chosen={tab()} onChoose={setTab} />
        <ol class={[styles['tasks'], scrollStyles['thin']]}>
          <For each={listed()} keyed={({ id }) => id}>
            {(task) => (
              <TrackTaskRow
                trackId={props.track.id}
                task={task()}
                description={describeTask(task())}
                isChosen={task() === chosen()}
                onChoose={() => setChosenId(task().id)}
              />
            )}
          </For>
        </ol>
        <TrackTip isUpgradable={isUpgradable()} onUpgrade={props.onUpgrade} />
      </section>
      <Show when={chosen()}>
        {(task) => <TaskDetails trackId={props.track.id} task={task()} description={describeTask(task())} />}
      </Show>
    </div>
  );
};
