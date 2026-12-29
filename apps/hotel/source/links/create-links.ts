import type { LinkControls } from '@volt/interface';
import { createGroupLinks } from './group-links.ts';
import type { LinkSources } from './link-target.ts';
import { createNavigatorLinks } from './navigator-links.ts';
import { createPanelLinks } from './panel-links.ts';

const EVENT_PREFIX = /^event:/;
const ROOM_ID = /^\d+$/;

export const createLinks = (sources: LinkSources): LinkControls => {
  const readers = { ...createGroupLinks(sources), ...createNavigatorLinks(sources), ...createPanelLinks(sources) };
  const findTarget = (link: string): (() => void) | undefined => {
    const [section = '', ...path] = link.replace(EVENT_PREFIX, '').split('/');
    if (ROOM_ID.test(section)) return () => sources.session.enterRoom(Number(section));
    return Object.entries(readers).find(([name]) => name === section)?.[1](path);
  };
  const refuse = (link: string): void =>
    sources.announcements.add({
      kind: 'message',
      topic: '',
      title: 'This link leads nowhere yet',
      text: `This client cannot open “${link}”.`,
      linkUrl: '',
      linkTitle: '',
    });
  return {
    canFollow: (link) => findTarget(link) !== undefined,
    follow: (link) => {
      if (link === '') return;
      const open = findTarget(link) ?? (() => refuse(link));
      open();
    },
  };
};
