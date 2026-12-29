import type { Avatar } from '@volt/world';

export const describeAvatarName = (avatar: Avatar, isBlocked: boolean): string =>
  isBlocked ? 'Blocked user' : avatar.name;
