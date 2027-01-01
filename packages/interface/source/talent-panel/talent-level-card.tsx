import type { TalentLevel, TalentTask, TalentTrackName } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { TalentReward } from './talent-reward.tsx';
import { TalentTaskCard } from './talent-task-card.tsx';
import styles from './talent-level.module.css';

interface TalentLevelCardProps {
  readonly trackName: TalentTrackName;
  readonly level: TalentLevel;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage' | 'progress'>;
  readonly onChoose: (task: TalentTask) => void;
}

const splitRows = (tasks: readonly TalentTask[]): readonly (readonly TalentTask[])[] => [
  tasks.filter((_task, index) => index % 2 === 0),
  tasks.filter((_task, index) => index % 2 === 1),
];

export const TalentLevelCard = (props: TalentLevelCardProps) => {
  const describer = createMemo(() => props.controls.progress.loadDescriber());
  const [isPictureMissing, setIsPictureMissing] = createSignal(false);
  const rows = createMemo(() => splitRows(props.level.tasks));
  const described = () => describer()(`talent.track.${props.trackName}.level.${props.level.level}`);
  return (
    <li class={styles['level']} data-status={props.level.status}>
      <Show when={!isPictureMissing()}>
        <img
          class={styles['illustration']}
          src={props.controls.locateImage(`talent/${props.trackName}_${props.level.level}.png`)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setIsPictureMissing(true)}
        />
      </Show>
      <h3 class={styles['title']}>{described().title}</h3>
      <p class={styles['description']}>{described().text}</p>
      <TalentReward level={props.level} controls={props.controls} />
      <div class={styles['tasks']}>
        <For each={rows()} keyed={false}>
          {(row) => (
            <div class={styles['row']}>
              <For each={row()} keyed={({ badgeCode }) => badgeCode}>
                {(task) => <TalentTaskCard task={task()} controls={props.controls} onChoose={props.onChoose} />}
              </For>
            </div>
          )}
        </For>
      </div>
    </li>
  );
};
