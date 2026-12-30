import type { DoorStatus } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './calendar-door.module.css';

interface CalendarDoorProps {
  readonly day: number;
  readonly status: DoorStatus;
  readonly isChosen: boolean;
  readonly rewardUrl: () => string | undefined;
  readonly onPress: () => void;
}

export const CalendarDoor = (props: CalendarDoorProps) => {
  const readText = useWindowTexts();
  return (
    <li class={styles['slot']}>
      <button
        class={styles['door']}
        type="button"
        tabindex={props.isChosen ? 0 : -1}
        data-status={props.status}
        aria-label={readText('campaign.calendar.heading.day', { number: props.day + 1 })}
        aria-current={props.isChosen ? 'date' : undefined}
        onClick={() => props.onPress()}
      >
        <Loading>
          <Show when={props.rewardUrl()}>{(url) => <img class={styles['reward']} src={url()} alt="" />}</Show>
        </Loading>
      </button>
    </li>
  );
};
