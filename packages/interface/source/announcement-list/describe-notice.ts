import type { Announcement } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { describeFriendRefusal } from './describe-friend-refusal.ts';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';
import { describePetNews } from './describe-pet-news.ts';
import { describeProgressNews } from './describe-progress-news.ts';
import { describeMute, describeReportNews } from './describe-safety-news.ts';
import { describeWiredReward } from './describe-wired-reward.ts';
import type { NoticeDescription } from './notice-box.tsx';

const CLUB_GIFTS_LINK = 'catalog/open/club_gifts';

export type NoticeContent = Exclude<Announcement, { readonly kind: 'closing' | 'reportAnswered' }>;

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

const NOTICE_DESCRIBERS: NoticeDescribers = {
  respected: ({ respectCount }) => ({ message: `You were respected! That makes ${respectCount}.` }),
  notice: ({ imageUrl, onPress, text }) => ({
    message: text,
    ...(imageUrl && { imageUrl }),
    ...(onPress && { onPress }),
  }),
  message: async (content, { controls }) => ({
    message: describeMessage(content, await controls.loadMessageTexts()).text,
  }),
  muted: ({ seconds }) => ({ message: describeMute(seconds) }),
  report: ({ news }) => ({ message: describeReportNews(news) }),
  itemReceived: async ({ giverName, itemId }, { controls }) => {
    const titles = await controls.loadCarriedItemTitles();
    return { message: `${giverName} gave you: ${titles.get(`handitem${itemId}`) ?? 'something'}` };
  },
  renamed: ({ name }) => ({ message: `Your name is now ${name}.` }),
  friendOnline: ({ figure, name }) => ({ message: `${name} is online`, figure }),
  clubGiftsReady: ({ giftCount }, { controls }) => ({
    message: `You can choose ${giftCount === 1 ? 'a club gift' : `${giftCount} club gifts`}. Press here to see them.`,
    onPress: () => controls.links.follow(CLUB_GIFTS_LINK),
  }),
  friendRefused: ({ reason }) => ({ message: describeFriendRefusal(reason) }),
  pet: ({ news }) => ({ message: describePetNews(news.kind, news) }),
  group: ({ name, news }) => ({ message: describeGroupNews(news, name) }),
  wiredReward: ({ result }) => ({ message: describeWiredReward(result) }),
  progress: (content, { progress }) => describeProgressNews(content, progress),
  achieved: async ({ badgeCode }, { badges }) => {
    const { title } = (await badges.loadAchievementDescriber())(badgeCode);
    return { message: `You earned ${title}!`, imageUrl: badges.locateBadge(badgeCode) };
  },
};

export const describeNotice = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  sources: NoticeSources,
): NoticeDescription | Promise<NoticeDescription> => NOTICE_DESCRIBERS[kind](content, sources);
