import type { Notice, WiredEdit } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { describeArrivalNews } from './describe-arrival-news.ts';
import { describeChestNews } from './describe-chest-news.ts';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';
import { describePetNews } from './describe-pet-news.ts';
import { describeProgressNews } from './describe-progress-news.ts';
import { describeMute, describeReportNews } from './describe-safety-news.ts';
import type { NoticeArt, NoticePictureContent } from './notice-picture.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';
import type { WiredNoticeTiming } from './wired-notice.tsx';

export type NoticeContent = Exclude<Notice, { readonly kind: 'notice' }>;

interface NoticeDescription {
  readonly message: Wording;
  readonly imageUrl?: string;
  readonly picture?: NoticePictureContent;
  readonly figure?: string;
  readonly wiredTiming?: WiredNoticeTiming;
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
const OWN_PETS_LINK = 'inventory/open/pets';
const CLICKS_CHANGED = 'notification.click_settings';

const TOPIC_ART: ReadonlyMap<string, NoticeArt> = new Map([['wired_chests.earnings', 'notice-chest-earnings']]);

const WIRED_EDIT_KEYS: Readonly<Record<WiredEdit, WindowTextKey>> = {
  copied: 'notification.wired.copied',
  saved: 'notification.wired.saved',
  pastedInto: 'notification.wired.pasted_into',
  pasteRefused: 'notification.wired.pasted_into_fail',
};

const NOTICE_DESCRIBERS: NoticeDescribers = {
  message: async (content, { controls }) => {
    const { imageUrl, link, text } = await describeMessage(content, controls);
    const art = TOPIC_ART.get(content.topic);
    return {
      message: text,
      ...(art ? { picture: { art } } : imageUrl && { imageUrl }),
      ...(link && { onPress: () => controls.links.follow(link.url) }),
    };
  },
  chestNews: ({ news, onPress }) => ({ ...describeChestNews(news), ...(onPress && { onPress }) }),
  muted: ({ seconds }) => ({ message: describeMute(seconds) }),
  report: ({ news }) => ({ message: describeReportNews(news) }),
  itemReceived: async ({ giverName, itemId }, { controls }) => {
    const titles = await controls.loadCarriedItemTitles();
    const key = `handitem${itemId}`;
    const values = { username: giverName, handitem: titles.get(key) ?? key };
    return { message: { key: 'widget.chatbubble.handitem', values } };
  },
  friendOnline: ({ figure, friendId, name }, { controls }) => ({
    message: { key: 'notifications.friend_online', values: { name } },
    figure,
    onPress: () => controls.links.follow(`messenger/${friendId}`),
  }),
  friendInSameRoom: () => ({ message: 'Your friend is in this room.' }),
  pet: ({ news }, { controls }) => ({
    message: describePetNews(news.kind, news),
    ...(news.kind === 'leveledUp' && {
      picture: { petFigure: news.figure },
      onPress: () => controls.links.follow(OWN_PETS_LINK),
    }),
  }),
  group: ({ news }, { controls }) => ({
    message: describeGroupNews(news.kind, news),
    ...((news.kind === 'invited' || news.kind === 'answerRefused') && {
      onPress: () => controls.links.follow(INVITATIONS_LINK),
    }),
  }),
  tradeCompleted: () => ({ message: { key: 'tradingdialog.done_messsage' }, picture: { art: 'notice-stamp' } }),
  blockChanged: ({ isBlocked }) => ({
    message: { key: isBlocked ? 'notification.blocked_player' : 'notification.unblocked_player' },
  }),
  arrived: async ({ news }, { controls }) => {
    const { link, ...description } = await describeArrivalNews(news.kind, news, controls);
    return { ...description, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
  wiredEdited: ({ result }) => ({
    message: { key: WIRED_EDIT_KEYS[result] },
    wiredTiming: { shownMilliseconds: 3300 },
  }),
  clicksChanged: async ({ isIgnored }, { controls }) => {
    const texts = await controls.loadMessageTexts();
    const keys = [...(isIgnored ? ['notification.click_settings_ignored'] : []), CLICKS_CHANGED];
    return {
      message: keys.map((key) => texts.get(key) ?? key).join(' '),
      wiredTiming: { shownMilliseconds: 10_800 },
    };
  },
  clicksPausable: ({ clicks }) => ({ message: { key: CLICKS_CHANGED }, wiredTiming: { clicks } }),
  progress: ({ news }, { controls }) => {
    const { link, ...description } = describeProgressNews(news.kind, news);
    return { ...description, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
  achieved: async ({ badgeCode, category }, { badges, controls }) => {
    const { title } = (await badges.loadAchievementDescriber())(badgeCode);
    return {
      message: { key: 'notification.new.achievement', values: { achievement_name: title } },
      imageUrl: badges.locateBadge(badgeCode),
      onPress: () => controls.links.follow(`questengine/achievements/${category}`),
    };
  },
};

export const describeNotice = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  sources: NoticeSources,
): NoticeDescription | Promise<NoticeDescription> => NOTICE_DESCRIBERS[kind](content, sources);
