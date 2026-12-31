import { type Avatar, BARE_BODY } from '@volt/world';

export const concealAvatar = (avatar: Avatar): Avatar => ({
  ...avatar,
  figure: BARE_BODY,
  isAsleep: false,
  isTyping: false,
});
