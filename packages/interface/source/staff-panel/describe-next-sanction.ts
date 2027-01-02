import type { NextSanction } from '@volt/world';
import { HOURS_PER_DAY } from '../write-duration.ts';

export const describeNextSanction = ({ hours, name }: NextSanction): string => {
  if (hours <= 0) return name;
  return hours > HOURS_PER_DAY ? `${name} ${Math.ceil(hours / HOURS_PER_DAY)} days` : `${name} ${hours}h`;
};
