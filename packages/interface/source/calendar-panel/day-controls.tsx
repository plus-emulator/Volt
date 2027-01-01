import type { Calendar } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './calendar-panel.module.css';

interface DayControlsProps {
  readonly calendar: Calendar;
  readonly controls: Pick<HotelControls, 'player' | 'progress'>;
  readonly chosenDay: number;
  readonly onChoose: (day: number) => void;
}

export const DayControls = (props: DayControlsProps) => {
  const { player } = props.controls;
  const { commands } = props.controls.progress;
  const isStaff = followSource(player, ({ permissions }) => permissions.has('campaign.calendar.force'));
  return (
    <>
      <div class={styles['previous']}>
        <ArtButton
          icon="calendar-back"
          title="«"
          label="Previous day"
          onPress={() => props.onChoose(props.chosenDay - 1)}
        />
      </div>
      <div class={styles['next']}>
        <ArtButton
          icon="calendar-forward"
          title="»"
          label="Next day"
          onPress={() => props.onChoose(props.chosenDay + 1)}
        />
      </div>
      <Show when={isStaff()}>
        <div class={styles['force']}>
          <PushButton
            isMainAction
            isDisabled={props.calendar.openedDays.has(props.chosenDay)}
            onPress={() => commands.openCalendarDoorAsStaff(props.calendar, props.chosenDay)}
          >
            Open as staff
          </PushButton>
        </div>
      </Show>
    </>
  );
};
