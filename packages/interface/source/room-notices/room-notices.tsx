import type { PlacementRefusal, Room, Trade, TradeEnding, WiredChests } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import { followSource } from '../follow-source.ts';
import { describeChestNews } from './describe-chest-news.ts';
import styles from './room-notices.module.css';

interface RoomNoticesProps {
  readonly room: Room;
  readonly trade: Trade;
  readonly chests: WiredChests;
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
  const chestNews = followSource(props.chests, ({ content }) => content.news);
  createEffect(chestNews, (news) => {
    const message = news && describeChestNews(news);
    if (message) setNotice({ message });
  });
  return (
    <div class={styles['area']}>
      <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
    </div>
  );
};
