import type { MemberFilter } from '@volt/world';
import type { LinkReaders, LinkSources } from './link-target.ts';

const MEMBER_LEVELS: ReadonlyMap<string, MemberFilter> = new Map<string, MemberFilter>([
  ['0', 'everyone'],
  ['1', 'administrators'],
  ['2', 'requested'],
  ['4', 'invited'],
]);
const GROUP_ID = /^[1-9]\d{0,9}$/;

export const createGroupLinks = ({ openPanel, session }: LinkSources): LinkReaders => {
  const { forums, groups } = session.panelCommands;
  const openGroup = (id = '') => (GROUP_ID.test(id) ? () => groups.open(Number(id)) : undefined);
  return {
    group: ([id]) => openGroup(id),
    'group-members': ([id = '', level = '0']) =>
      GROUP_ID.test(id)
        ? () => groups.openMembers({ groupId: Number(id), filter: MEMBER_LEVELS.get(level) ?? 'everyone' })
        : undefined,
    groupforum: ([id = '']) => (GROUP_ID.test(id) ? () => forums.open(Number(id)) : forums.browse),
    groups: ([action = 'open', id]) => {
      if (action === 'create') return groups.prepareFounding;
      if (action === 'open' || action === 'invites') return () => openPanel('groups');
      return action === 'manage' || action === 'invite-friends' ? openGroup(id) : undefined;
    },
  };
};
