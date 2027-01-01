import { followTimeLeft, loadPanelArt, type PluginApi } from '@volt/plugin-api';
import type { SeasonMessage } from '../generated/messages.ts';
import styles from './season-banner.module.css';

interface SeasonBannerProps {
  readonly season: SeasonMessage;
  readonly hotel: PluginApi;
}

const ClockSign = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
  >
    <circle cx="6" cy="6" r="4.75" />
    <path d="M6 3.5V6l1.75 1.25" stroke-linecap="round" />
  </svg>
);

export const SeasonBanner = (props: SeasonBannerProps) => {
  loadPanelArt('reward-track');
  const timeLeft = followTimeLeft(() => props.season.endsAt);
  const describeEnd = (): string => {
    const time = timeLeft();
    return time === undefined ? props.hotel.text('over') : props.hotel.text('ends', { time });
  };
  return (
    <header class={styles['banner']}>
      <strong class={styles['name']}>{props.season.name}</strong>
      <span class={styles['end']}>
        <ClockSign />
        {describeEnd()}
      </span>
      <span class={styles['guide']} />
      <span class={styles['presents']} />
    </header>
  );
};
