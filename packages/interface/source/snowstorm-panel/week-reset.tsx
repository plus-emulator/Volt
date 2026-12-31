import { useWindowTexts } from '../window-texts.tsx';
import styles from './match-ranking-window.module.css';

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

export const WeekReset = (props: { readonly minutesLeft: number }) => {
  const readText = useWindowTexts();
  const hoursLeft = () => Math.floor(props.minutesLeft / MINUTES_PER_HOUR);
  return (
    <p class={styles['reset']}>
      {readText('snowwar.leaderboard.weekly_reset', {
        days: Math.floor(hoursLeft() / HOURS_PER_DAY),
        hours: hoursLeft() % HOURS_PER_DAY,
        minutes: props.minutesLeft % MINUTES_PER_HOUR,
      })}
    </p>
  );
};
