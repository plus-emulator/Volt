import type { RankingFact, RankingRow } from '@volt/world';
import { describeMoment } from '../describe-moment.ts';

const NOTHING = '–';
const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const WHOLE_NUMBER = /^-?\d+$/;

const writeNumber = (written = ''): string =>
  WHOLE_NUMBER.test(written) ? BigInt(written).toLocaleString() : written || NOTHING;

const writeMoment = (moment: number): string => {
  if (moment <= 0) return NOTHING;
  const minutes = Math.floor((Date.now() - moment) / MILLISECONDS_PER_MINUTE);
  return minutes < MINUTES_PER_HOUR ? `${Math.max(1, minutes)}m ago` : describeMoment(moment);
};

const FACT_WRITERS: Readonly<Record<RankingFact, (row: RankingRow) => string>> = {
  name: ({ name }) => name,
  value: ({ value }) => writeNumber(value),
  changedAt: ({ changedAt }) => writeMoment(changedAt),
  createdAt: ({ createdAt }) => writeMoment(createdAt),
  level: ({ level }) => writeNumber(level),
  valueText: ({ valueText }) => valueText ?? NOTHING,
};

export const writeRankingFact = (row: RankingRow, fact: RankingFact): string => FACT_WRITERS[fact](row);
