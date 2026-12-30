import type { Avatar } from '@volt/world';
import { BARE_BODY } from './wardrobe.ts';

export const concealAvatar = (avatar: Avatar): Avatar => ({
  ...avatar,
  figure: BARE_BODY,
  isAsleep: false,
  isTyping: false,
});
