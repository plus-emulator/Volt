import type { NextSanction } from '@volt/world';

const HOURS_PER_DAY = 24;

export const describeNextSanction = ({ hours, name }: NextSanction): string => {
  if (hours <= 0) return name;
  return hours > HOURS_PER_DAY ? `${name} ${Math.ceil(hours / HOURS_PER_DAY)} days` : `${name} ${hours}h`;
};
