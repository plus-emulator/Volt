import type { Avatar } from '@volt/world';
import { BARE_BODY } from './wardrobe.ts';

export const concealAvatar = (avatar: Avatar, shown: Avatar | undefined): Avatar => ({
  ...avatar,
  figure: BARE_BODY,
  danceNumber: shown?.danceNumber ?? avatar.danceNumber,
  carriedItemId: shown?.carriedItemId ?? avatar.carriedItemId,
  isAsleep: false,
  isTyping: false,
});
