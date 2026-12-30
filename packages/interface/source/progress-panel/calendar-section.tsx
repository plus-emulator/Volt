import { type Calendar, type DoorStatus, listDoors } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './calendar-section.module.css';
import type { SectionProps } from './section-props.ts';

const STATUS_TITLES: Readonly<Record<DoorStatus, string>> = {
  ahead: 'Later',
  ready: 'Open me!',
  opened: '✓ Opened',
  missed: 'Missed',
};

const isShut = (status: DoorStatus): boolean => status === 'ahead' || status === 'missed';

export const CalendarSection = (props: SectionProps) => {
  loadPanelArt('calendar');
  const { commands, loadDescriber, player, progress } = props.controls;
  const isStaff = followSource(player, ({ permissions }) => permissions.has('campaign.calendar.force'));
  const calendar = followSource(progress, (source) => source.calendar);
  const describer = createMemo(() => loadDescriber());
  const openDoor = (doors: Calendar, day: number, status: DoorStatus): void => {
    if (isShut(status)) commands.openCalendarDoorAsStaff(doors, day);
    else commands.openCalendarDoor(doors, day);
  };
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
                    title={isStaff() && isShut(status()) ? 'Open it as staff' : undefined}
                    disabled={status() !== 'ready' && !(isStaff() && isShut(status()))}
                    onClick={() => openDoor(shown(), day, status())}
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
