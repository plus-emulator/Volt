import type { Moment, ScheduleEntry, StateMessage } from './generated/messages.ts';

export type MomentChoice = Moment | 'auto';

export interface ShownMoments {
  readonly current: Moment;
  readonly next: Moment;
  readonly nextStrength: number;
}

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;
const FADE_MINUTES = 45;
const MILLISECONDS_PER_MINUTE = 60_000;

export const MOMENTS: readonly Moment[] = ['Sunrise', 'Day', 'Sunset', 'Evening', 'Night'];

const stayAt = (moment: Moment): ShownMoments => ({ current: moment, next: moment, nextStrength: 0 });

const fadeTo = (current: Moment, next: Moment, minutesLeft: number): ShownMoments => ({
  current,
  next,
  nextStrength: minutesLeft < FADE_MINUTES ? Math.min(1, 1 - minutesLeft / FADE_MINUTES) : 0,
});

const countMinutesUntil = ({ minuteOfDay }: ScheduleEntry, minute: number): number =>
  (minuteOfDay - minute + MINUTES_PER_DAY) % MINUTES_PER_DAY || MINUTES_PER_DAY;

const findMinuteOfDay = (time: number): number => {
  const date = new Date(time);
  return date.getHours() * MINUTES_PER_HOUR + date.getMinutes();
};

const followPlayerClock = ({ moment, schedule }: StateMessage, time: number): ShownMoments => {
  const minute = findMinuteOfDay(time);
  const comingEntries = schedule.toSorted(
    (first, second) => countMinutesUntil(first, minute) - countMinutesUntil(second, minute),
  );
  const [next] = comingEntries;
  const current = comingEntries.at(-1);
  return next && current ? fadeTo(current.moment, next.moment, countMinutesUntil(next, minute)) : stayAt(moment);
};

const followHotelClock = ({ moment, nextChangeAt, schedule }: StateMessage, time: number): ShownMoments => {
  const position = schedule.findIndex((entry) => entry.moment === moment);
  const next = schedule[(position + 1) % schedule.length];
  if (nextChangeAt === null || !next) return stayAt(moment);
  return fadeTo(moment, next.moment, (Date.parse(nextChangeAt) - time) / MILLISECONDS_PER_MINUTE);
};

export const findMoments = (state: StateMessage, choice: MomentChoice, time: number): ShownMoments => {
  if (state.canPick && choice !== 'auto') return stayAt(choice);
  if (state.pinned) return stayAt(state.moment);
  return state.timeMode === 'PlayerClock' ? followPlayerClock(state, time) : followHotelClock(state, time);
};

const isSame = (first: ShownMoments, second: ShownMoments): boolean =>
  first.current === second.current && first.next === second.next && first.nextStrength === second.nextStrength;

export const isSameMoments = (first: ShownMoments | undefined, second: ShownMoments | undefined): boolean =>
  first && second ? isSame(first, second) : first === second;
