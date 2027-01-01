import type { MemberFilter } from '@volt/world';
import { isId } from '../is-id.ts';
import type { LinkReaders, LinkSources } from './link-target.ts';

const MEMBER_LEVELS: ReadonlyMap<string, MemberFilter> = new Map<string, MemberFilter>([
  ['0', 'everyone'],
  ['1', 'administrators'],
  ['2', 'requested'],
  ['4', 'invited'],
]);

export const createGroupLinks = ({ forumWindow, groupWindows, openPanel, session }: LinkSources): LinkReaders => {
  const { groups } = session.panelCommands;
  const openGroup = (id = '') => (isId(id) ? () => groupWindows.open(Number(id)) : undefined);
  return {
    group: ([id]) => openGroup(id),
    'group-members': ([id = '', level = '0']) =>
      isId(id)
        ? () => {
            const filter = MEMBER_LEVELS.get(level) ?? 'everyone';
            groupWindows.openPart({ groupId: Number(id), part: 'members', filter });
          }
        : undefined,
    groupforum: ([id = '']) => (isId(id) ? () => forumWindow.open(Number(id)) : () => forumWindow.browse()),
    groups: ([action = 'open', id]) => {
      if (action === 'create') return groups.prepareFounding;
      if (action === 'open' || action === 'invites') return () => openPanel('groups');
      return action === 'manage' || action === 'invite-friends' ? openGroup(id) : undefined;
    },
  };
};
