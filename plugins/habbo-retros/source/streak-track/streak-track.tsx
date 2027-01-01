import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import { listStreakDays } from '../streak.ts';
import { StreakHeader } from './streak-header.tsx';
import styles from './streak-track.module.css';

interface StreakTrackProps {
  readonly state: StateMessage;
  readonly canVote: boolean;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

const BONUS_ROOM = 28;

export const StreakTrack = (props: StreakTrackProps) => {
  const { locateFile, text } = props.hotel;
  const isDone = (day: number) => day < props.state.nextDay;
  const nameDay = (day: number) => {
    if (day !== props.state.nextDay) return text('streak.day', { day });
    return text(props.canVote ? 'streak.today' : 'streak.next');
  };
  return (
    <section class={styles['streak']}>
      <StreakHeader state={props.state} canVote={props.canVote} hotel={props.hotel} />
      <ol class={styles['days']}>
        <For each={listStreakDays(props.state)}>
          {({ bonus, day }) => (
            <li
              class={styles['day']}
              data-done={isDone(day) ? '' : undefined}
              data-next={day === props.state.nextDay ? '' : undefined}
              data-bonus={bonus ? '' : undefined}
            >
              <span class={styles['mark']}>
                <Show
                  when={bonus}
                  fallback={
                    <Show when={isDone(day)} fallback={day}>
                      <img class={styles['tick']} src={locateFile('tick.png')} alt="" draggable="false" />
                    </Show>
                  }
                >
                  {(reward) => <RewardPicture reward={reward()} room={BONUS_ROOM} describe={props.describe} />}
                </Show>
              </span>
              {nameDay(day)}
            </li>
          )}
        </For>
      </ol>
    </section>
  );
};
