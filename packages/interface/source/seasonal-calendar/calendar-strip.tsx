import type { Quest } from '@volt/world';
import { createSignal, For, onSettled, Show, untrack } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { CalendarDay } from './list-calendar-days.ts';
import styles from './calendar-strip.module.css';

interface CalendarStripProps {
  readonly days: readonly CalendarDay[];
  readonly today: number;
  readonly dayCount: number;
  readonly nameDay: (number: number) => string;
  readonly locatePicture: (name: string) => string;
  readonly onOpen: (quest: Quest) => void;
}

interface DayCellProps extends Pick<CalendarStripProps, 'locatePicture' | 'nameDay' | 'onOpen'> {
  readonly day: CalendarDay;
  readonly isToday: boolean;
}

const VISIBLE_DAYS = 7;
const DAYS_BEFORE_TODAY = 3;
const DAY_PIXELS = 80;

const DayCell = (props: DayCellProps) => {
  const picture = (): string =>
    `day${props.day.number}_${props.day.stage === 'completed' ? 'completed' : 'uncomplete'}`;
  return (
    <li
      class={styles['day']}
      data-stage={props.day.stage}
      data-is-today={props.isToday ? '' : undefined}
      style={{ '--position': props.day.number - 1 }}
    >
      <HotelPicture class={styles['picture']} url={props.locatePicture(picture())} />
      <span class={styles['label']}>{props.nameDay(props.day.number)}</span>
      <Show when={props.day.stage === 'open' && props.day.quest}>
        {(quest) => (
          <button
            class={styles['open']}
            type="button"
            aria-label={props.nameDay(props.day.number)}
            onClick={() => props.onOpen(quest())}
          />
        )}
      </Show>
    </li>
  );
};

interface TurnButtonProps {
  readonly title: string;
  readonly direction: 'back' | 'next';
  readonly isEnd: boolean;
  readonly onTurn: () => void;
}

const TurnButton = (props: TurnButtonProps) => (
  <button
    class={styles[props.direction]}
    type="button"
    aria-label={props.title}
    disabled={props.isEnd}
    onClick={() => props.onTurn()}
  />
);

const Background = (props: Pick<CalendarStripProps, 'locatePicture'> & { readonly sliceCount: number }) => (
  <For each={Array.from({ length: props.sliceCount }, (_slice, position) => position + 1)}>
    {(slice) => (
      <li class={styles['slice']} aria-hidden="true" style={{ '--slice': slice - 1 }}>
        <HotelPicture url={props.locatePicture(`background_${slice}`)} />
      </li>
    )}
  </For>
);

export const CalendarStrip = (props: CalendarStripProps) => {
  const [viewport, setViewport] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [firstDay, setFirstDay] = createSignal(0);
  const lastFirstDay = (): number =>
    Math.max(0, Math.min(props.days.length - DAYS_BEFORE_TODAY - 1, props.dayCount - VISIBLE_DAYS));
  const sliceCount = (): number => Math.ceil((lastFirstDay() + VISIBLE_DAYS + 1) / VISIBLE_DAYS);
  const scrollTo = (day: number, behavior: ScrollBehavior): void =>
    viewport()?.scrollTo({ left: Math.min(Math.max(day, 0), lastFirstDay()) * DAY_PIXELS, behavior });
  onSettled(() => scrollTo(untrack(() => props.today) - DAYS_BEFORE_TODAY, 'instant'));
  return (
    <div class={styles['calendar']}>
      <div
        ref={setViewport}
        class={styles['viewport']}
        onScroll={({ currentTarget }) => setFirstDay(Math.round(currentTarget.scrollLeft / DAY_PIXELS))}
      >
        <ol class={styles['strip']} style={{ '--most-scrolled': lastFirstDay() }}>
          <Background sliceCount={sliceCount()} locatePicture={props.locatePicture} />
          <For each={props.days} keyed={({ number }) => number}>
            {(day) => (
              <DayCell
                day={day()}
                isToday={day().number === props.today}
                nameDay={props.nameDay}
                locatePicture={props.locatePicture}
                onOpen={props.onOpen}
              />
            )}
          </For>
        </ol>
      </div>
      <TurnButton
        title="Earlier days"
        direction="back"
        isEnd={firstDay() === 0}
        onTurn={() => scrollTo(firstDay() - 1, 'smooth')}
      />
      <TurnButton
        title="Later days"
        direction="next"
        isEnd={firstDay() >= lastFirstDay()}
        onTurn={() => scrollTo(firstDay() + 1, 'smooth')}
      />
    </div>
  );
};
