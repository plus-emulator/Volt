const WIRED_STYLES = ['light', 'dark', 'midnight', 'twilight', 'forest', 'rose', 'frost', 'crimson'] as const;
const DECEMBER = 11;
const LAST_HOLIDAY = 6;
const FIRST_CELEBRATION = 26;

export type WiredStyle = (typeof WIRED_STYLES)[number];

export const USUAL_STYLE = '';

const storeStyle = (style: WiredStyle): string => (style === 'light' ? 'illumina' : `${style} illumina`);

export const STORED_STYLES = WIRED_STYLES.map((style) => ({ style, stored: storeStyle(style) }));

export const findWiredStyle = (stored: string): WiredStyle | undefined =>
  STORED_STYLES.find((known) => known.stored === stored)?.style;

export const isHolidaySeason = (today: Date): boolean =>
  today.getUTCMonth() === DECEMBER || (today.getUTCMonth() === 0 && today.getUTCDate() <= LAST_HOLIDAY);

export const isCelebration = (today: Date): boolean =>
  today.getUTCMonth() === 0 || today.getUTCDate() >= FIRST_CELEBRATION;

export const findBoxFrame = (style: WiredStyle) => (style === 'light' ? 'wired' : (`wired-${style}` as const));
