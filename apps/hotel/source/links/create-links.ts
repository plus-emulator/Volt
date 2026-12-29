import type { LinkControls } from '@volt/interface';
import type { LinkSources } from './link-target.ts';

const loadFinder = () => import('./find-link-target.ts');

export const createLinks = (sources: LinkSources): LinkControls => {
  const refuse = (link: string): void =>
    sources.announcements.add({
      kind: 'message',
      topic: '',
      title: 'This link leads nowhere yet',
      text: `This client cannot open “${link}”.`,
      linkUrl: '',
      linkTitle: '',
    });
  const follow = async (link: string): Promise<void> => {
    const { findLinkTarget } = await loadFinder();
    const open = findLinkTarget(link, sources) ?? (() => refuse(link));
    open();
  };
  return {
    loadReach: async () => {
      const { findLinkTarget } = await loadFinder();
      return (link) => findLinkTarget(link, sources) !== undefined;
    },
    follow: (link) => {
      if (link !== '') void follow(link);
    },
  };
};
