import type { Announcement, FriendRefusal } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { describeChestNews } from './describe-chest-news.ts';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';
import { describePetNews } from './describe-pet-news.ts';
import { describeProgressNews } from './describe-progress-news.ts';
import { describeMute, describeReportNews } from './describe-safety-news.ts';
import type { AlertContent } from './describe-alert.ts';
import type { NoticeDescription } from './notice-box.tsx';

export type NoticeContent = Exclude<
  Announcement,
  Exclude<AlertContent, { readonly kind: 'message' }> | { readonly kind: 'clubGiftsReady' | 'dailyMessages' | 'notice' }
>;

export interface NoticeSources {
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly progress: ProgressControls;
}

type ContentByKind = { readonly [Content in NoticeContent as Content['kind']]: Content };

type NoticeDescribers = {
  readonly [Kind in keyof ContentByKind]: (
    content: ContentByKind[Kind],
    sources: NoticeSources,
  ) => NoticeDescription | Promise<NoticeDescription>;
};

const FRIEND_REFUSALS: Readonly<Record<FriendRefusal, string>> = {
  sameRoom: 'Your friend is in this room.',
  nobodyAround: 'Nobody is in a room right now.',
};

const NOTICE_DESCRIBERS: NoticeDescribers = {
  respected: ({ respectCount }) => ({
    message:
      respectCount === undefined
        ? { key: 'notifications.text.respect.1' }
        : { key: 'notifications.text.respect.2', values: { count: respectCount } },
  }),
  message: async (content, { controls }) => {
    const { imageUrl, link, text } = await describeMessage(content, controls);
    return {
      message: text,
      ...(imageUrl && { imageUrl }),
      ...(link && { onPress: () => controls.links.follow(link.url) }),
    };
  },
  chestNews: ({ news, onPress }) => ({ message: describeChestNews(news), ...(onPress && { onPress }) }),
  muted: ({ seconds }) => ({ message: describeMute(seconds) }),
  report: ({ news }) => ({ message: describeReportNews(news) }),
  itemReceived: async ({ giverName, itemId }, { controls }) => {
    const titles = await controls.loadCarriedItemTitles();
    const key = `handitem${itemId}`;
    const values = { username: giverName, handitem: titles.get(key) ?? key };
    return { message: { key: 'widget.chatbubble.handitem', values } };
  },
  friendOnline: ({ figure, name }) => ({ message: { key: 'notifications.friend_online', values: { name } }, figure }),
  friendRefused: ({ reason }) => ({ message: FRIEND_REFUSALS[reason] }),
  pet: ({ news }) => ({ message: describePetNews(news.kind, news) }),
  group: ({ name, news }) => ({ message: describeGroupNews(news, name) }),
  tradeCompleted: () => ({ message: { key: 'tradingdialog.done_messsage' } }),
  progress: (content, { progress }) => describeProgressNews(content, progress),
  achieved: async ({ badgeCode }, { badges }) => {
    const { title } = (await badges.loadAchievementDescriber())(badgeCode);
    return {
      message: { key: 'notifications.text.achievement', values: { badge_name: title } },
      imageUrl: badges.locateBadge(badgeCode),
    };
  },
};

export const describeNotice = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  sources: NoticeSources,
): NoticeDescription | Promise<NoticeDescription> => NOTICE_DESCRIBERS[kind](content, sources);
