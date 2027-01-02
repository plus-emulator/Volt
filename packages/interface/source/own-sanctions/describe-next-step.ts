import type { SanctionStep } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';
import { HOURS_PER_DAY } from '../write-duration.ts';

export const describeNextStep = ({ hours, name }: SanctionStep, readText: TextReader): string => {
  if (name === 'ALERT') return readText('help.sanction.next.alert');
  if (name === 'MUTE') return readText('help.sanction.next.mute', { hours });
  if (name === 'BAN_PERMANENT') return readText('help.sanction.next.permban');
  return hours > HOURS_PER_DAY
    ? readText('help.sanction.next.ban.days', { days: Math.ceil(hours / HOURS_PER_DAY) })
    : readText('help.sanction.next.ban', { hours });
};

export const countProbationDays = (hours: number): number => Math.ceil(hours / HOURS_PER_DAY);
