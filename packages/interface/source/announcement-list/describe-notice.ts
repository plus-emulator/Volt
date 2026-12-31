import type { Notice, WiredEdit } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { describeChestNews } from './describe-chest-news.ts';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';
import { describePetNews } from './describe-pet-news.ts';
import { describeProgressNews } from './describe-progress-news.ts';
import { describeMute, describeReportNews } from './describe-safety-news.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';

export type NoticeContent = Exclude<Notice, { readonly kind: 'notice' }>;

interface NoticeDescription {
  readonly message: Wording;
  readonly imageUrl?: string;
  readonly figure?: string;
  readonly isFromWired?: boolean;
  readonly onPress?: () => void;
}

export interface NoticeSources {
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
}

type ContentByKind = { readonly [Content in NoticeContent as Content['kind']]: Content };

type NoticeDescribers = {
  readonly [Kind in keyof ContentByKind]: (
    content: ContentByKind[Kind],
    sources: NoticeSources,
  ) => NoticeDescription | Promise<NoticeDescription>;
};

const INVITATIONS_LINK = 'event:groups/invites';

const WIRED_EDIT_KEYS: Readonly<Record<WiredEdit, WindowTextKey>> = {
  copied: 'notification.wired.copied',
  saved: 'notification.wired.saved',
  pastedInto: 'notification.wired.pasted_into',
  pasteRefused: 'notification.wired.pasted_into_fail',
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
  friendInSameRoom: () => ({ message: 'Your friend is in this room.' }),
  pet: ({ news }) => ({ message: describePetNews(news.kind, news) }),
  group: ({ news }, { controls }) => ({
    message: describeGroupNews(news.kind, news),
    ...((news.kind === 'invited' || news.kind === 'answerRefused') && {
      onPress: () => controls.links.follow(INVITATIONS_LINK),
    }),
  }),
  tradeCompleted: () => ({ message: { key: 'tradingdialog.done_messsage' } }),
  wiredEdited: ({ result }) => ({ message: { key: WIRED_EDIT_KEYS[result] }, isFromWired: true }),
  progress: ({ news }, { controls }) => {
    const { link, message } = describeProgressNews(news.kind, news);
    return { message, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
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
