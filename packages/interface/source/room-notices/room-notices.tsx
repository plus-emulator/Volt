import type { ChestNews, PlacementRefusal, Room, Trade, TradeEnding } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import styles from './room-notices.module.css';

interface RoomNoticesProps {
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

export const RoomNotices = (props: RoomNoticesProps) => {
  const [notice, setNotice] = createSignal<Notice | undefined>();
  onCleanup(
    props.room.subscribe((change) => {
      if (change.kind === 'placementRefused') setNotice({ message: PLACEMENT_MESSAGES[change.reason] });
    }),
  );
  onCleanup(
    props.trade.subscribe(() => {
      const { ending } = props.trade;
      if (ending) setNotice({ message: TRADE_MESSAGES[ending] });
    }),
  );
  const { chests, trading } = props.wiredChests;
  const showChestNews = async (news: Exclude<ChestNews, { readonly kind: 'rewarded' }>): Promise<void> => {
    const { describeChestNews } = await import('./describe-chest-news.ts');
    setNotice({ message: describeChestNews(news) });
  };
  const chestNews = followSource(chests, ({ content }) => content.news);
  createEffect(chestNews, (news) => {
    if (news?.kind === 'rewarded') {
      const { reward } = news;
      if (!reward.isShownAtOnce) {
        setNotice({ message: 'You got a reward. Press here to see it.', onPress: () => trading.showReward(reward) });
      }
      return;
    }
    if (news) void showChestNews(news);
  });
  return (
    <div class={styles['area']}>
      <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
    </div>
  );
};
