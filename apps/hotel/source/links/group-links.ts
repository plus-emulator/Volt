import type { LinkReaders, LinkSources } from './link-target.ts';

export const createGroupLinks = ({ openPanel, session }: LinkSources): LinkReaders => {
  const { forums, groups } = session.community;
  const openGroup = (id: string | undefined) => (Number(id) > 0 ? () => groups.open(Number(id)) : undefined);
  return {
    group: ([id]) => openGroup(id),
    groupforum: ([id]) => (Number(id) > 0 ? () => forums.open(Number(id)) : forums.browse),
    groups: ([action, id]) =>
      action === 'create' ? groups.prepareFounding : (openGroup(id) ?? (() => openPanel('groups'))),
  };
};
