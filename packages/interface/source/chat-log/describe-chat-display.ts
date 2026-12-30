import type { BubbleWidth, ChatDisplay, ChatSpeed } from '@volt/world';

const TEXT_SCALES = [1, 1.15, 1.3, 1.5, 1.75];

export const WIDEST_BUBBLES: Readonly<Record<BubbleWidth, string>> = {
  wide: '100%',
  normal: '20.9375rem',
  thin: '14.0625rem',
};

export const RISE_INTERVAL_MILLISECONDS: Readonly<Record<ChatSpeed, number>> = {
  fast: 3000,
  normal: 6000,
  slow: 12_000,
};

export const describeChatDisplay = ({ bubbleWidth, textSize }: ChatDisplay): Record<string, string> => ({
  '--text-scale': String(TEXT_SCALES[textSize] ?? 1),
  '--widest-bubble': WIDEST_BUBBLES[bubbleWidth],
});
