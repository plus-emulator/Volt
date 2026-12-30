import type { DoorStatus } from '@volt/world';
import styles from './calendar-panel.module.css';

interface CalendarHeadingProps {
  readonly day: number;
  readonly status: DoorStatus | undefined;
  readonly rewardName?: string | undefined;
}

const STATUS_TEXTS: Readonly<Record<DoorStatus, string>> = {
  ahead: 'It is too early for this door.',
  ready: 'A gift waits behind this door. Press it to open the door.',
  opened: 'You opened this door before.',
  missed: 'This door is closed for good.',
};

export const CalendarHeading = (props: CalendarHeadingProps) => (
  <hgroup class={styles['heading']} aria-live="polite">
    <h3 class={styles['day']}>{props.rewardName ? 'You received a gift!' : `Day ${props.day + 1}`}</h3>
    <p class={styles['text']}>{props.rewardName ?? (props.status && STATUS_TEXTS[props.status])}</p>
  </hgroup>
);
