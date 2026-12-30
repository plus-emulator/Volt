import type { Announcements, ChestNews, PlacementRefusal, Room, Trade, TradeEnding } from '@volt/world';
import { onCleanup, resolve } from 'solid-js';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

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

const TRADE_MESSAGES: Readonly<Partial<Record<TradeEnding, string>>> = {
  completed: 'The trade is complete.',
  cancelled: 'The trade was cancelled.',
  partnerUnavailable: 'That player does not accept trades.',
  partnerTrading: 'That player is already trading with someone else.',
};

const TRADE_KEYS: Readonly<Partial<Record<TradeEnding, string>>> = {
  forbiddenInHotel: 'inventory.trading.openfail.1',
  forbiddenInRoom: 'inventory.trading.openfail.6',
  alreadyTrading: 'inventory.trading.openfail.7',
};

export const announceRoomNews = ({ announcements, room, trade, wiredChests }: RoomNewsSources): void => {
  const readText = useWindowTexts();
  const show = (text: string, onPress?: () => void): void =>
    announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress });
  const showTradeEnding = (ending: TradeEnding): void => {
    const key = TRADE_KEYS[ending];
    if (key) void resolve(() => readText(key)).then((text) => show(text));
    else show(TRADE_MESSAGES[ending] ?? '');
  };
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
      if (trade.ending) showTradeEnding(trade.ending);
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
