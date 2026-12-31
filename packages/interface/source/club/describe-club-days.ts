import type { TextReader } from '../window-texts.tsx';

const DAYS_PER_MONTH = 31;
const DAY_TEXTS = {
  missing: { short: 'catalog.club_gift.vip_missing', long: 'catalog.club_gift.vip_missing.long' },
  past: { short: 'catalog.club_gift.past_club', long: 'catalog.club_gift.past_club.long' },
} as const;

export const describeClubDays = (readText: TextReader, kind: keyof typeof DAY_TEXTS, days: number): string =>
  days < DAYS_PER_MONTH
    ? readText(DAY_TEXTS[kind].short, { days })
    : readText(DAY_TEXTS[kind].long, { days: days % DAYS_PER_MONTH, months: Math.floor(days / DAYS_PER_MONTH) });
