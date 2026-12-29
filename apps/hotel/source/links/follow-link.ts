import { findLinkTarget } from './find-link-target.ts';
import type { LinkSources } from './link-target.ts';

export const followLink = (link: string, sources: LinkSources): void => {
  const open = findLinkTarget(link, sources);
  if (open) open();
  else {
    sources.announcements.add({
      kind: 'message',
      topic: '',
      title: 'This link leads nowhere yet',
      text: `This client cannot open “${link}”.`,
      linkUrl: '',
      linkTitle: '',
    });
  }
};
