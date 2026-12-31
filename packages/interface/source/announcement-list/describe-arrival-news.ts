import type { ArrivalNews } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { Wording } from '../window-texts.tsx';
import type { NoticePictureContent } from './notice-picture.tsx';

interface ArrivalDescription {
  readonly message: Wording;
  readonly imageUrl?: string;
  readonly picture?: NoticePictureContent;
  readonly link?: string;
}

type NewsByKind = { readonly [News in ArrivalNews as News['kind']]: News };

type ArrivalDescribers = {
  readonly [Kind in keyof NewsByKind]: (
    news: NewsByKind[Kind],
    controls: AnnouncementControls,
  ) => ArrivalDescription | Promise<ArrivalDescription>;
};

const EARNINGS_LINK = 'habboUI/open/vault';

const ARRIVAL_DESCRIBERS: ArrivalDescribers = {
  diamonds: ({ amount }) => ({
    message: { key: 'notifications.text.loyalty.received', values: { AMOUNT: amount } },
    picture: { art: 'notice-diamonds' },
  }),
  clubGift: async ({ gift }, { loadRewardDescriber }) => {
    const imageUrl = gift && (await loadRewardDescriber([gift]))(gift).iconUrl;
    return { message: { key: 'notifications.text.club_gift.received' }, ...(imageUrl && { imageUrl }) };
  },
  recyclerBox: () => ({ message: { key: 'notifications.text.recycle.ok' }, picture: { art: 'notice-recycled' } }),
  earnings: () => ({
    message: { key: 'notification.earning.new' },
    picture: { art: 'notice-earnings' },
    link: EARNINGS_LINK,
  }),
  bubbleStyle: ({ bubbleStyle, isAdded }) => ({
    message: { key: isAdded ? 'notification.chatstyles.added' : 'notification.chatstyles.removed' },
    picture: { bubbleStyle },
  }),
};

export const describeArrivalNews = <Kind extends keyof NewsByKind>(
  kind: Kind,
  news: NewsByKind[Kind],
  controls: AnnouncementControls,
): ArrivalDescription | Promise<ArrivalDescription> => ARRIVAL_DESCRIBERS[kind](news, controls);
