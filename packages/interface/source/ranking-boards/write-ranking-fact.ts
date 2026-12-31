import type { RankingFact, RankingRow } from '@volt/world';
import type { WiredTextReader } from '../wired-texts.tsx';

interface FactWords {
  readonly now: number;
  readonly text: WiredTextReader;
}

const NOTHING = '-';
export const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const CLOCK_DIGITS = 2;
const WHOLE_NUMBER = /^[+-]?\d+$/;
const EVERY_THOUSAND = /\B(?=(?:\d{3})+$)/g;
const LAST_DOT = /\.$/;
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const writeNumber = (written = ''): string =>
  (WHOLE_NUMBER.test(written) ? written.replaceAll(EVERY_THOUSAND, ',') : written) || NOTHING;

const writeClock = (moment: Date): string =>
  [moment.getHours(), moment.getMinutes()].map((part) => String(part).padStart(CLOCK_DIGITS, '0')).join(':');

const writeMoment = (milliseconds: number, { now, text }: FactWords): string => {
  if (milliseconds <= 0) return NOTHING;
  const minutes = Math.floor((now - milliseconds) / MILLISECONDS_PER_MINUTE);
  if (minutes >= 0 && minutes < MINUTES_PER_HOUR) {
    return text('wiredfurni.variable_leaderboard.minutes_ago', { minutes: Math.max(1, minutes) });
  }
  const moment = new Date(milliseconds);
  const today = new Date(now);
  if (moment.toDateString() === today.toDateString()) return writeClock(moment);
  const month = text(`wiredfurni.params.time.month.${MONTHS[moment.getMonth()] ?? 1}`).replace(LAST_DOT, '');
  const year = moment.getFullYear();
  return `${month} ${moment.getDate()}${year === today.getFullYear() ? '' : `, ${year}`}`;
};

const FACT_WRITERS: Readonly<Record<RankingFact, (row: RankingRow, words: FactWords) => string>> = {
  name: ({ name }) => name,
  value: ({ value }) => writeNumber(value),
  changedAt: ({ changedAt }, words) => writeMoment(changedAt, words),
  createdAt: ({ createdAt }, words) => writeMoment(createdAt, words),
  level: ({ level }) => writeNumber(level),
  valueText: ({ valueText }) => valueText ?? NOTHING,
};

export const writeRankingFact = (row: RankingRow, fact: RankingFact, words: FactWords): string =>
  FACT_WRITERS[fact](row, words);
