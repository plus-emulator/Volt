export const EVERYONE = 0;
export const GROUPS = [1, 2, 3] as const;

export type Audience = typeof EVERYONE | (typeof GROUPS)[number];

const GROUP_MEMBERS = 2;
const GROUP_ADMINS = 3;

export const hasBit = (bits: number, position: number): boolean => Math.floor(bits / 2 ** position) % 2 === 1;

export const listImplied = (chosen: number): readonly number[] => {
  if (hasBit(chosen, EVERYONE)) return GROUPS;
  return hasBit(chosen, GROUP_MEMBERS) ? [GROUP_ADMINS] : [];
};
