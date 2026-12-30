import type { FoundingOptions, NewGroup } from '@volt/world';

export interface IdentityProblem {
  readonly kind: 'missing' | 'controllers';
  readonly titleKey: string;
  readonly title: string;
  readonly textKey: string;
  readonly text: string;
}

const MISSING: IdentityProblem = {
  kind: 'missing',
  titleKey: 'group.edit.error.title',
  title: 'Error editing Group',
  textKey: 'group.edit.error.no.name.or.room.selected',
  text: "You can't leave the Group name or homeroom empty!",
};

const CONTROLLERS: IdentityProblem = {
  kind: 'controllers',
  titleKey: 'group.edit.error.warning',
  title: 'Warning',
  textKey: 'group.edit.error.controllers',
  text: 'The room you selected as your Group homeroom has users with room rights. Group rights will override them.',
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
