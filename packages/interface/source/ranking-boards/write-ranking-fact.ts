import type { RankingFact, RankingRow } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

const NOTHING = '-';
const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const WHOLE_NUMBER = /^-?\d+$/;
const CLOCK = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' });
const MONTH_KEYS = [
  'wiredfurni.params.time.month.1',
  'wiredfurni.params.time.month.2',
  'wiredfurni.params.time.month.3',
  'wiredfurni.params.time.month.4',
  'wiredfurni.params.time.month.5',
  'wiredfurni.params.time.month.6',
  'wiredfurni.params.time.month.7',
  'wiredfurni.params.time.month.8',
  'wiredfurni.params.time.month.9',
  'wiredfurni.params.time.month.10',
  'wiredfurni.params.time.month.11',
  'wiredfurni.params.time.month.12',
] as const;

const writeNumber = (written = ''): string =>
  WHOLE_NUMBER.test(written) ? BigInt(written).toLocaleString('en-US') : written || NOTHING;

const writeDay = (day: Date, now: Date, readText: TextReader): string => {
  const monthKey = MONTH_KEYS[day.getMonth()];
  const month = monthKey ? readText(monthKey).replace(/\.$/, '') : '';
  const year = day.getFullYear() === now.getFullYear() ? '' : `, ${day.getFullYear()}`;
  return `${month} ${day.getDate()}${year}`;
};

const writeMoment = (moment: number, readText: TextReader): string => {
  if (moment <= 0) return NOTHING;
  const now = new Date();
  const day = new Date(moment);
  const minutes = Math.floor((now.getTime() - moment) / MILLISECONDS_PER_MINUTE);
  if (minutes < MINUTES_PER_HOUR) {
    return readText('wiredfurni.variable_leaderboard.minutes_ago', { minutes: Math.max(1, minutes) });
  }
  return day.toDateString() === now.toDateString() ? CLOCK.format(day) : writeDay(day, now, readText);
};

const FACT_WRITERS: Readonly<Record<RankingFact, (row: RankingRow, readText: TextReader) => string>> = {
  name: ({ name }) => name,
  value: ({ value }) => writeNumber(value),
  changedAt: ({ changedAt }, readText) => writeMoment(changedAt, readText),
  createdAt: ({ createdAt }, readText) => writeMoment(createdAt, readText),
  level: ({ level }) => writeNumber(level),
  valueText: ({ valueText }) => valueText ?? NOTHING,
};

export const writeRankingFact = (row: RankingRow, fact: RankingFact, readText: TextReader): string =>
  FACT_WRITERS[fact](row, readText);
