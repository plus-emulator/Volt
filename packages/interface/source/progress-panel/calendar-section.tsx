import { type DoorStatus, listDoors } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import styles from './calendar-section.module.css';
import type { SectionProps } from './section-props.ts';

const STATUS_TITLES: Readonly<Record<DoorStatus, string>> = {
  ahead: 'Later',
  ready: 'Open me!',
  opened: '✓ Opened',
  missed: 'Missed',
};

export const CalendarSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const calendar = followSource(progress, (source) => source.calendar);
  const describer = createMemo(() => loadDescriber());
  return (
    <Show when={calendar()} fallback="No calendar is open right now.">
      {(shown) => (
        <>
          <strong>{describer()(`campaign.calendar.${shown().name}`).title}</strong>
          <ol class={styles['doors']}>
            <For each={listDoors(shown())} keyed={false}>
              {(status, day) => (
                <li>
                  <button
                    class={styles['door']}
                    type="button"
                    data-status={status()}
                    disabled={status() !== 'ready'}
                    onClick={() => commands.openCalendarDoor(shown(), day)}
                  >
                    <b>Day {day + 1}</b>
                    {STATUS_TITLES[status()]}
                  </button>
                </li>
              )}
            </For>
          </ol>
        </>
      )}
    </Show>
  );
};
