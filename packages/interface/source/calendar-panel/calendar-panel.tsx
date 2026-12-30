import { type Calendar, listDoors } from '@volt/world';
import { createEffect, createMemo, createSignal, For, Loading, Show, untrack } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { CalendarDoor } from './calendar-door.tsx';
import { CalendarHeading } from './calendar-heading.tsx';
import styles from './calendar-panel.module.css';
import { describeDoorReward } from './describe-door-reward.ts';

interface CalendarPanelProps {
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const CALENDAR_RULES: WindowRules = { size: ['auto', 607], margins: [36, 3, 3] };

const followChosenDoor = (row: HTMLElement, day: number) => {
  const observer = new ResizeObserver(() => {
    const door = row.children[day];
    if (!(door instanceof HTMLElement)) return;
    door.scrollIntoView({ block: 'nearest', inline: 'center' });
    row.style.setProperty('--chosen-start', `${door.offsetLeft - row.scrollLeft}px`);
  });
  observer.observe(row);
  return () => observer.disconnect();
};

const CalendarDoors = (props: CalendarPanelProps & { readonly calendar: Calendar }) => {
  const { commands, player, progress } = props.controls;
  const isStaff = followSource(player, ({ permissions }) => permissions.has('campaign.calendar.force'));
  const doorReward = followSource(progress, (source) => source.doorReward);
  const [chosenDay, setChosenDay] = createSignal(untrack(() => props.calendar.today));
  const statuses = createMemo(() => listDoors(props.calendar));
  const description = createMemo(() => describeDoorReward(doorReward(), props.controls));
  const [row, setRow] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const choose = (day: number): void => {
    if (day >= 0 && day < props.calendar.dayCount) setChosenDay(day);
  };
  createEffect(
    () => [row(), chosenDay()] as const,
    ([shownRow, day]) => shownRow && followChosenDoor(shownRow, day),
  );
  return (
    <div class={styles['calendar']}>
      <Loading fallback={<CalendarHeading day={chosenDay()} status={statuses()[chosenDay()]} />}>
        <CalendarHeading
          day={chosenDay()}
          status={statuses()[chosenDay()]}
          rewardName={doorReward()?.day === chosenDay() ? description()?.title : undefined}
        />
      </Loading>
      <ol ref={setRow} class={styles['doors']}>
        <For each={statuses()} keyed={false}>
          {(status, day) => (
            <CalendarDoor
              day={day}
              status={status()}
              isChosen={day === chosenDay()}
              rewardUrl={() => (doorReward()?.day === day ? description()?.iconUrl : undefined)}
              onPress={() => {
                if (day !== chosenDay()) choose(day);
                else if (status() === 'ready') commands.openCalendarDoor(props.calendar, day);
              }}
            />
          )}
        </For>
      </ol>
      <div class={styles['previous']}>
        <ArtButton icon="calendar-back" title="«" label="Previous day" onPress={() => choose(chosenDay() - 1)} />
      </div>
      <div class={styles['next']}>
        <ArtButton icon="calendar-forward" title="»" label="Next day" onPress={() => choose(chosenDay() + 1)} />
      </div>
      <Show when={isStaff()}>
        <div class={styles['force']}>
          <PushButton
            isMainAction
            isDisabled={statuses()[chosenDay()] === 'opened'}
            onPress={() => commands.openCalendarDoorAsStaff(props.calendar, chosenDay())}
          >
            Open as staff
          </PushButton>
        </div>
      </Show>
    </div>
  );
};

export const CalendarPanel = (props: CalendarPanelProps) => {
  loadPanelArt('calendar');
  const calendar = followSource(props.controls.progress, (source) => source.calendar);
  return (
    <div class={styles['place']}>
      <Panel title="Calendar" rules={calendar() && CALENDAR_RULES} onClose={props.onClose}>
        <Show when={calendar()} fallback={<p class={styles['notice']}>No calendar is open right now.</p>}>
          {(shown) => <CalendarDoors {...props} calendar={shown()} />}
        </Show>
      </Panel>
    </div>
  );
};
