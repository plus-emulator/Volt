import type { ArrivalNews } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import { EARNINGS_LINK } from '../link-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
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
    controls: Pick<HotelControls, 'progress'>,
  ) => ArrivalDescription | Promise<ArrivalDescription>;
};

const CLAIM_FAILED = 'claim_product.result.4';
const CLAIM_KEYS: ReadonlyMap<number, WindowTextKey> = new Map([
  [0, 'claim_product.result.0'],
  [1, 'claim_product.result.1'],
  [2, 'claim_product.result.2'],
  [3, 'claim_product.result.3'],
]);

const ARRIVAL_DESCRIBERS: ArrivalDescribers = {
  diamonds: ({ amount }) => ({
    message: { key: 'notifications.text.loyalty.received', values: { AMOUNT: amount } },
    picture: { art: 'notice-diamonds' },
  }),
  clubGift: async ({ gift }, { progress: { loadRewardDescriber } }) => {
    const imageUrl = gift && (await loadRewardDescriber([gift]))(gift).iconUrl;
    return { message: { key: 'notifications.text.club_gift.received' }, ...(imageUrl && { imageUrl }) };
  },
  song: ({ creator, title }) => ({
    message: { key: 'soundmachine.notification.playing', values: { songname: title, songauthor: creator } },
    picture: { isBlank: true },
  }),
  dragonClaim: ({ answer }) => ({
    message: {
      key: CLAIM_KEYS.get(answer) ?? CLAIM_FAILED,
      values: { claim_name: { key: 'claim_product.name.cursed_dragon_adoption' } },
    },
  }),
  raffle: ({ outcome }) => ({ message: { key: `notification.raffle.${outcome}` }, picture: { art: 'notice-limited' } }),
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
  controls: Pick<HotelControls, 'progress'>,
): ArrivalDescription | Promise<ArrivalDescription> => ARRIVAL_DESCRIBERS[kind](news, controls);
