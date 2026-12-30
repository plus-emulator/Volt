import type { Avatar } from '@volt/world';

export const describeAvatarName = ({ isBlocked, name }: Avatar): string => (isBlocked ? 'Blocked user' : name);
