import type { NameVerdict } from '@volt/world';

export const NAME_ACCEPTED = 0;

const NAME_VERDICTS: Readonly<Record<number, NameVerdict>> = {
  [NAME_ACCEPTED]: 'free',
  2: 'short',
  3: 'long',
  5: 'taken',
  6: 'taken',
};

export const judgeName = (outcome: number): NameVerdict => NAME_VERDICTS[outcome] ?? 'invalid';
