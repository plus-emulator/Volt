import type { Avatar } from './avatar.ts';

const RIDING_EFFECTS: ReadonlySet<number> = new Set([77, 103]);

export const isRiding = ({ effectNumber }: Pick<Avatar, 'effectNumber'>): boolean => RIDING_EFFECTS.has(effectNumber);

export const findRiddenPet = (avatars: ReadonlyMap<number, Avatar>, rider: Avatar): Avatar | undefined => {
  const { x, y } = rider.position;
  return isRiding(rider)
    ? avatars.values().find(({ isRidden, position }) => isRidden && position.x === x && position.y === y)
    : undefined;
};
