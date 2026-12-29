import type { MemberFilter } from '@volt/world';
import type { LinkReaders, LinkSources } from './link-target.ts';

const MEMBER_LEVELS: readonly MemberFilter[] = ['everyone', 'administrators', 'requested'];

export const createGroupLinks = ({ openPanel, session }: LinkSources): LinkReaders => {
  const { forums, groups } = session.community;
  const openGroup = (id: string | undefined) => (Number(id) > 0 ? () => groups.open(Number(id)) : undefined);
  return {
    group: ([id]) => openGroup(id),
    'group-members': ([id, level]) =>
      Number(id) > 0
        ? () => groups.openMembers({ groupId: Number(id), filter: MEMBER_LEVELS[Number(level)] ?? 'everyone' })
        : undefined,
    groupforum: ([id]) => (Number(id) > 0 ? () => forums.open(Number(id)) : forums.browse),
    groups: ([action, id]) =>
      action === 'create' ? groups.prepareFounding : (openGroup(id) ?? (() => openPanel('groups'))),
  };
};
