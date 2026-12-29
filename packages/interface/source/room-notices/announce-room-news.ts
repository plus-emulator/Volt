import type { Announcements, ChestNews, PlacementRefusal, Room, Trade, TradeEnding } from '@volt/world';
import { onCleanup } from 'solid-js';
import type { WiredChestControls } from '../wired-chest-controls.ts';

interface RoomNewsSources {
  readonly announcements: Announcements;
  readonly room: Room;
  readonly trade: Trade;
  readonly wiredChests: WiredChestControls;
}

const PLACEMENT_MESSAGES: Readonly<Record<PlacementRefusal, string>> = {
  blocked: 'You cannot place that here.',
  forbidden: 'You need rights in this room to place furniture.',
  limited: 'This room already has the most it can hold of that furniture.',
  petsForbidden: 'The owner of this room does not allow pets.',
  petsLimited: 'This room already has the most pets it can hold.',
};

const TRADE_MESSAGES: Readonly<Record<TradeEnding, string>> = {
  completed: 'The trade is complete.',
  cancelled: 'The trade was cancelled.',
  forbiddenInHotel: 'Trading is closed in the whole hotel right now.',
  forbiddenInRoom: 'Trading is not allowed in this room.',
  partnerUnavailable: 'That player does not accept trades.',
  partnerTrading: 'That player is already trading with someone else.',
  alreadyTrading: 'You are already trading. Finish that trade first.',
};

export const announceRoomNews = ({ announcements, room, trade, wiredChests }: RoomNewsSources): void => {
  const show = (text: string, onPress?: () => void): void =>
    announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress });
  const { chests, trading } = wiredChests;
  const showChestNews = async (news: ChestNews): Promise<void> => {
    if (news.kind !== 'rewarded') {
      const { describeChestNews } = await import('./describe-chest-news.ts');
      show(describeChestNews(news));
      return;
    }
    const { reward } = news;
    if (!reward.isShownAtOnce) show('You got a reward. Press here to see it.', () => trading.showReward(reward));
  };
  let knownNews = chests.content.news;
  onCleanup(
    room.subscribe((change) => {
      if (change.kind === 'placementRefused') show(PLACEMENT_MESSAGES[change.reason]);
    }),
  );
  onCleanup(
    trade.subscribe(() => {
      if (trade.ending) show(TRADE_MESSAGES[trade.ending]);
    }),
  );
  onCleanup(
    chests.subscribe(() => {
      const { news } = chests.content;
      if (news === knownNews) return;
      knownNews = news;
      if (news) void showChestNews(news);
    }),
  );
};
