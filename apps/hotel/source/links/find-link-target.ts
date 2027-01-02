import { isId } from './is-id.ts';
import { createGuideLinks } from './guide-links.ts';
import { createGroupLinks } from './group-links.ts';
import type { LinkSources, LinkTarget } from './link-target.ts';
import { createNavigatorLinks } from './navigator-links.ts';
import { createPanelLinks, createShopLinks, createToolLinks } from './panel-links.ts';
import { createStaffLinks } from './staff-links.ts';

const EVENT_PREFIX = /^event:/;

export const findLinkTarget = (link: string, sources: LinkSources): LinkTarget | undefined => {
  const place = link.replace(EVENT_PREFIX, '');
  const [section = '', ...path] = place.split('/');
  if (isId(section)) return () => sources.session.enterRoom(Number(section));
  const readers = {
    ...createGroupLinks(sources),
    ...createGuideLinks(sources),
    ...createNavigatorLinks(sources),
    ...createPanelLinks(sources),
    ...createShopLinks(sources),
    ...createToolLinks(sources),
    ...createStaffLinks(sources),
  };
  const reader = Object.entries(readers).find(([name]) => name === section)?.[1];
  if (reader) return reader(path);
  const contributedLink = sources.contributions.links.entries.find(({ id }) => `${place}/`.startsWith(`${id}/`));
  return contributedLink && (() => contributedLink.onOpen(place));
};

export const followLink = (link: string, sources: LinkSources): void => {
  const open = findLinkTarget(link, sources);
  if (open) open();
  else {
    sources.session.announcements.add({
      kind: 'message',
      topic: '',
      title: 'This link leads nowhere yet',
      text: `This client cannot open “${link}”.`,
      linkUrl: '',
      linkTitle: '',
    });
  }
};
