import { createGroupLinks } from './group-links.ts';
import type { LinkSources, LinkTarget } from './link-target.ts';
import { createNavigatorLinks } from './navigator-links.ts';
import { createPanelLinks, createToolLinks } from './panel-links.ts';

const EVENT_PREFIX = /^event:/;
const ROOM_ID = /^\d+$/;

export const findLinkTarget = (link: string, sources: LinkSources): LinkTarget | undefined => {
  const place = link.replace(EVENT_PREFIX, '');
  const contributedLink = sources.contributions.links.entries.find(({ id }) => `${place}/`.startsWith(`${id}/`));
  if (contributedLink) return () => contributedLink.onOpen(place);
  const [section = '', ...path] = place.split('/');
  if (ROOM_ID.test(section)) return () => sources.session.enterRoom(Number(section));
  const readers = {
    ...createGroupLinks(sources),
    ...createNavigatorLinks(sources),
    ...createPanelLinks(sources),
    ...createToolLinks(sources),
  };
  return Object.entries(readers).find(([name]) => name === section)?.[1](path);
};
