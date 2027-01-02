import { createCountdown } from '../create-countdown.ts';
import { useWindowTexts } from '../window-texts.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import { HOURS_PER_DAY, MINUTES_PER_HOUR, SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './match-ranking-window.module.css';

export const WeekReset = (props: { readonly resetsAt: number }) => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(
    () => props.resetsAt,
    () => SECONDS_PER_MINUTE,
  );
  const minutesLeft = () => Math.ceil(secondsLeft() / SECONDS_PER_MINUTE);
  const hoursLeft = () => Math.floor(minutesLeft() / MINUTES_PER_HOUR);
  return (
    <p class={[styles['reset'], outlineStyles['outlined']]}>
      {readText('snowwar.leaderboard.weekly_reset', {
        days: Math.floor(hoursLeft() / HOURS_PER_DAY),
        hours: hoursLeft() % HOURS_PER_DAY,
        minutes: minutesLeft() % MINUTES_PER_HOUR,
      })}
    </p>
  );
};
