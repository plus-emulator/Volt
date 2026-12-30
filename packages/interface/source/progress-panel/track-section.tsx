import type { RewardTrack } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { PremiumCard } from './premium-card.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import { TrackRewards } from './track-rewards.tsx';
import { TrackTaskRow } from './track-task-row.tsx';

export const TrackSection = (props: SectionProps) => {
  const { loadDescriber, progress } = props.controls;
  const tracks = followSource(progress, ({ rewardTracks }) => rewardTracks);
  const describer = createMemo(() => loadDescriber());
  const [chosenId, setChosenId] = createSignal('');
  const shown = (): RewardTrack | undefined => tracks().get(chosenId()) ?? tracks().values().next().value;
  const options = () =>
    Array.from(tracks().keys(), (id) => ({ value: id, title: describer()(`reward_track.${id}`).title }));
  return (
    <SectionWindow title="Reward tracks" rules={{ place: ['center', 20] }} frame="track-blue" onClose={props.onClose}>
      <Show when={shown()} fallback={<p>There are no reward tracks now.</p>}>
        {(track) => (
          <>
            <SelectField title="Reward track" options={options()} value={track().id} onChange={setChosenId} />
            <div class={styles['rows']}>
              <p>
                <b>{track().points} points</b> {describer()(`reward_track.${track().id}`).text}
              </p>
              <TrackRewards track={track()} controls={props.controls} />
              <PremiumCard track={track()} controls={props.controls} />
              <h3 class={styles['heading']}>Tasks that give points</h3>
              <For each={track().tasks} keyed={({ id }) => id}>
                {(task) => (
                  <TrackTaskRow
                    task={task()}
                    description={describer()(`reward_track.${track().id}.task.${task().id}`)}
                    isLocked={task().isPremium && !track().hasPremium}
                  />
                )}
              </For>
            </div>
          </>
        )}
      </Show>
    </SectionWindow>
  );
};
