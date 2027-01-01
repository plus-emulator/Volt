import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { findBonusDay } from '../streak.ts';
import styles from './streak-track.module.css';

interface StreakHeaderProps {
  readonly state: StateMessage;
  readonly canVote: boolean;
  readonly hotel: PluginApi;
}

export const StreakHeader = (props: StreakHeaderProps) => {
  const { locateFile, text } = props.hotel;
  const describeBonus = () => {
    const { nextDay, streak } = props.state;
    const bonusDay = findBonusDay(props.state);
    if (bonusDay === undefined) return text('streak.keep');
    if (bonusDay === nextDay) return text(props.canVote ? 'streak.bonus_today' : 'streak.bonus_next');
    return text('streak.bonus_in', { days: bonusDay - streak });
  };
  return (
    <header class={styles['header']}>
      <img class={styles['flame']} src={locateFile('flame.png')} alt="" draggable="false" />
      <div class={styles['title']}>
        <strong>
          {props.state.streak === 0 ? text('streak.none') : text('streak.days', { days: props.state.streak })}
        </strong>
        <span class={styles['hint']}>{describeBonus()}</span>
      </div>
      <Show when={props.state.bestStreak > 0}>
        <span class={styles['best']}>{text('streak.best', { days: props.state.bestStreak })}</span>
      </Show>
    </header>
  );
};
