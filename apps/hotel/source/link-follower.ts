import type { PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Announcements, Catalogue } from '@volt/world';

interface LinkTargets {
  readonly announcements: Announcements;
  readonly catalogue: Catalogue;
  readonly session: HotelSession;
  readonly openPanel: (name: PanelName) => void;
}

const ROOM_LINK = /^(?:navigator\/goto\/)?(\d+)$/;
const FORUM_LINK = /^groupforum\/(\d+)$/;
const PANELS_BY_SECTION: Readonly<Record<string, PanelName>> = {
  achievements: 'progress',
  'avatar-editor': 'figure',
  avatareditor: 'figure',
  catalog: 'catalogue',
  friends: 'friends',
  'friends-messenger': 'friends',
  inventory: 'inventory',
  navigator: 'navigator',
  questengine: 'progress',
  quests: 'progress',
  reward_track: 'progress',
  talent: 'progress',
};

const findDestination = (link: string, session: HotelSession): (() => void) | undefined => {
  const [, roomId] = ROOM_LINK.exec(link) ?? [];
  if (roomId) return () => session.enterRoom(Number(roomId));
  const [, groupId] = FORUM_LINK.exec(link) ?? [];
  return groupId ? () => session.community.forums.open(Number(groupId)) : undefined;
};

export const createLinkFollower =
  ({ announcements, catalogue, openPanel, session }: LinkTargets) =>
  (link: string): void => {
    if (link === '') return;
    const visit = findDestination(link, session);
    if (visit) {
      visit();
      return;
    }
    const [section = '', , ...page] = link.split('/');
    const panelName = PANELS_BY_SECTION[section];
    if (panelName === 'catalogue' && page.length > 0) catalogue.wantPage(page.join('/'));
    if (panelName) openPanel(panelName);
    else {
      announcements.add({
        kind: 'message',
        topic: '',
        title: 'This link leads nowhere yet',
        text: `This client cannot open “${link}”.`,
        linkUrl: '',
        linkTitle: '',
      });
    }
  };
