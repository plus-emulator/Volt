import type { Avatar } from '@volt/world';
import { BARE_BODY } from './wardrobe.ts';

export const concealAvatar = (avatar: Avatar): Avatar => ({
  ...avatar,
  figure: BARE_BODY,
  danceNumber: 0,
  carriedItemId: 0,
  isAsleep: false,
  isTyping: false,
});
