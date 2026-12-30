import type { FoundingOptions, NewGroup } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface IdentityProblem {
  readonly kind: 'missing' | 'controllers';
  readonly titleKey: WindowTextKey;
  readonly textKey: WindowTextKey;
}

const MISSING: IdentityProblem = {
  kind: 'missing',
  titleKey: 'group.edit.error.title',
  textKey: 'group.edit.error.no.name.or.room.selected',
};

const CONTROLLERS: IdentityProblem = {
  kind: 'controllers',
  titleKey: 'group.edit.error.warning',
  textKey: 'group.edit.error.controllers',
};

export const findIdentityProblem = (
  draft: NewGroup,
  rooms: FoundingOptions['rooms'],
  warnedRoomId: number,
): IdentityProblem | undefined => {
  const room = rooms.find(({ id }) => id === draft.roomId);
  if (draft.name.length === 0 || !room) return MISSING;
  return room.hasRightsHolders && room.id !== warnedRoomId ? CONTROLLERS : undefined;
};
