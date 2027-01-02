import type { Notice } from '@volt/world';
import { describeArrivalNews } from './describe-arrival-news.ts';
import { describeChestNews } from './describe-chest-news.ts';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';
import { describePetNews } from './describe-pet-news.ts';
import { describeProgressNews } from './describe-progress-news.ts';
import { describeMute, describeReportNews } from './describe-safety-news.ts';
import { describeTreasureNews } from './describe-treasure-news.ts';
import { describeWiredNews } from './describe-wired-news.ts';
import type { NoticePictureContent } from './notice-picture.tsx';
import type { HotelControls } from '../hotel-controls.ts';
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

type ContentByKind = { readonly [Content in NoticeContent as Content['kind']]: Content };

type NoticeDescribers = {
  readonly [Kind in keyof ContentByKind]: (
    content: ContentByKind[Kind],
    controls: Pick<HotelControls, 'announcements' | 'badges' | 'campaigns' | 'links' | 'progress'>,
  ) => NoticeDescription | Promise<NoticeDescription>;
};

const INVITATIONS_LINK = 'event:groups/invites';
const OWN_PETS_LINK = 'inventory/open/pets';
const CLICKS_CHANGED = 'notification.click_settings';

const NOTICE_DESCRIBERS: NoticeDescribers = {
  message: async (content, controls) => {
    const { imageUrl, link, text } = await describeMessage(content, controls.announcements);
    return {
      message: text,
      ...(imageUrl && { imageUrl }),
      ...(link && { onPress: () => controls.links.follow(link.url) }),
    };
  },
  chestNews: ({ news }, controls) => ({
    ...describeChestNews(news),
    ...(news.kind === 'rewarded' && { onPress: () => controls.announcements.rewardWindows.open(news.reward) }),
  }),
  muted: ({ seconds }) => ({ message: describeMute(seconds) }),
  report: ({ news }) => ({ message: describeReportNews(news) }),
  itemReceived: async ({ giverName, itemId }, controls) => {
    const titles = await controls.announcements.loadCarriedItemTitles();
    const key = `handitem${itemId}`;
    const values = { username: giverName, handitem: titles.get(key) ?? key };
    return { message: { key: 'widget.chatbubble.handitem', values } };
  },
  friendOnline: ({ figure, friendId, name }, controls) => ({
    message: { key: 'notifications.friend_online', values: { name } },
    figure,
    onPress: () => controls.links.follow(`messenger/${friendId}`),
  }),
  friendInSameRoom: () => ({ message: 'Your friend is in this room.' }),
  pet: ({ news }, controls) => ({
    message: describePetNews(news.kind, news),
    ...(news.kind === 'leveledUp' && {
      picture: { petFigure: news.figure },
      onPress: () => controls.links.follow(OWN_PETS_LINK),
    }),
  }),
  group: ({ news }, controls) => ({
    message: describeGroupNews(news.kind, news),
    ...((news.kind === 'invited' || news.kind === 'answerRefused') && {
      onPress: () => controls.links.follow(INVITATIONS_LINK),
    }),
  }),
  tradeCompleted: () => ({ message: { key: 'tradingdialog.done_messsage' }, picture: { art: 'notice-stamp' } }),
  blockChanged: ({ isBlocked }) => ({
    message: { key: isBlocked ? 'notification.blocked_player' : 'notification.unblocked_player' },
  }),
  arrived: async ({ news }, controls) => {
    const { link, ...description } = await describeArrivalNews(news.kind, news, controls);
    return { ...description, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
  clicksChanged: ({ isIgnored }) => ({
    message: { key: CLICKS_CHANGED },
    wiredTiming: { shownMilliseconds: 10_800, isIgnored },
  }),
  clicksPausable: () => ({ message: { key: CLICKS_CHANGED }, wiredTiming: { isPausable: true } }),
  wired: ({ news }, controls) => {
    const { link, ...description } = describeWiredNews(news);
    return { ...description, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
  progress: ({ news }, controls) => {
    const { link, ...description } = describeProgressNews(news.kind, news);
    return { ...description, ...(link && { onPress: () => controls.links.follow(link) }) };
  },
  treasureHunt: ({ news }, { campaigns }) => describeTreasureNews(news, campaigns),
  achieved: async ({ badgeCode, category }, controls) => {
    const { title } = (await controls.badges.loadAchievementDescriber())(badgeCode);
    return {
      message: { key: 'notification.new.achievement', values: { achievement_name: title } },
      imageUrl: controls.badges.locateBadge(badgeCode),
      onPress: () => controls.links.follow(`questengine/achievements/${category}`),
    };
  },
};

export const describeNotice = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  controls: Pick<HotelControls, 'announcements' | 'badges' | 'campaigns' | 'links' | 'progress'>,
): NoticeDescription | Promise<NoticeDescription> => NOTICE_DESCRIBERS[kind](content, controls);
