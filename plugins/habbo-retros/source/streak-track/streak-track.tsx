import { type PluginApi, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { findBonusDay, listStreakDays } from '../streak.ts';
import styles from './streak-track.module.css';

interface StreakTrackProps {
  readonly state: StateMessage;
  readonly canVote: boolean;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

export const StreakTrack = (props: StreakTrackProps) => {
  const { text } = props.hotel;
  const describeBonus = () => {
    const { nextDay, streak } = props.state;
    const bonusDay = findBonusDay(props.state);
    if (bonusDay === undefined) return text('streak.keep');
    if (bonusDay === nextDay) return text(props.canVote ? 'streak.bonus_today' : 'streak.bonus_next');
    return text('streak.bonus_in', { days: bonusDay - streak });
  };
  const nameDay = (day: number) => {
    if (day !== props.state.nextDay) return text('streak.day', { day });
    return text(props.canVote ? 'streak.today' : 'streak.next');
  };
  return (
    <section class={styles['streak']}>
      <strong>
        {props.state.streak === 0 ? text('streak.none') : text('streak.days', { days: props.state.streak })}
      </strong>
      <Show when={props.state.bestStreak > 0}>
        <span class={styles['best']}>{text('streak.best', { days: props.state.bestStreak })}</span>
      </Show>
      <span class={styles['hint']}>{describeBonus()}</span>
      <ol class={styles['days']}>
        <For each={listStreakDays(props.state)}>
          {({ bonus, day }) => (
            <li
              class={[
                styles['day'],
                day < props.state.nextDay && styles['done'],
                day === props.state.nextDay && styles['next'],
              ]}
            >
              <span class={styles['mark']}>
                <Show when={bonus} fallback={day < props.state.nextDay ? '✓' : day}>
                  {(reward) => <RewardImage reward={readReward(reward())} describe={props.describe} isSmall />}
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
