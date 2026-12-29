import type { PanelName } from '@volt/interface';
import type { Announcements } from '@volt/world';

interface LinkTargets {
  readonly announcements: Announcements;
  readonly enterRoom: (roomId: number) => void;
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
  ({ announcements, enterRoom, openPanel }: LinkTargets) =>
  (link: string): void => {
    if (link === '') return;
    const [, roomId] = ROOM_LINK.exec(link) ?? [];
    const panelName = PANELS_BY_SECTION[link.split('/')[0] ?? ''];
    if (roomId) enterRoom(Number(roomId));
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
