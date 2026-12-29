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

export const createLinkFollower =
  ({ announcements, catalogue, openPanel, session }: LinkTargets) =>
  (link: string): void => {
    if (link === '') return;
    const [section = '', , ...page] = link.split('/');
    const [, roomId] = ROOM_LINK.exec(link) ?? [];
    const panelName = PANELS_BY_SECTION[section];
    if (panelName === 'catalogue' && page.length > 0) catalogue.wantPage(page.join('/'));
    if (roomId) session.enterRoom(Number(roomId));
    else if (panelName) openPanel(panelName);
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
