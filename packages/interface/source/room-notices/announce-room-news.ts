import type { Announcements, ChestNews, PlacementRefusal, Room, Trade, TradeEnding } from '@volt/world';
import { onCleanup } from 'solid-js';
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

export const announceRoomNews = ({ announcements, room, trade, wiredChests }: RoomNewsSources): void => {
  const readText = useWindowTexts();
  const show = (text: string, onPress?: () => void): void =>
    announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress });
  const showTradeEnding = async (ending: TradeEnding): Promise<void> => {
    const { describeTradeEnding } = await import('./describe-room-news.ts');
    describeTradeEnding(ending, readText, show);
  };
  const { chests, trading } = wiredChests;
  const showChestNews = async (news: ChestNews): Promise<void> => {
    if (news.kind !== 'rewarded') {
      const { describeChestNews } = await import('./describe-room-news.ts');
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
      if (trade.ending) void showTradeEnding(trade.ending);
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
