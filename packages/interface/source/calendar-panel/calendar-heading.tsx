import type { DoorStatus } from '@volt/world';
import squeezedStyles from '../squeezed-text/squeezed-text.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './calendar-panel.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface CalendarHeadingProps {
  readonly day: number;
  readonly status: DoorStatus | undefined;
  readonly rewardName?: string | undefined;
}

const STATUS_TEXTS: Readonly<Record<DoorStatus, WindowTextKey>> = {
  ahead: 'campaign.calendar.info.future',
  ready: 'campaign.calendar.info.available.desktop',
  opened: 'campaign.calendar.info.unlocked',
  missed: 'campaign.calendar.info.expired',
};

export const CalendarHeading = (props: CalendarHeadingProps) => {
  const readText = useWindowTexts();
  return (
    <hgroup class={styles['heading']} aria-live="polite">
      <h3 class={[squeezedStyles['squeezed'], styles['day']]}>
        {props.rewardName
          ? readText('campaign.calendar.heading.product.received')
          : readText('campaign.calendar.heading.day', { number: props.day + 1 })}
      </h3>
      <p class={styles['text']}>{props.rewardName ?? (props.status && readText(STATUS_TEXTS[props.status]))}</p>
    </hgroup>
  );
};
