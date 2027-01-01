import { type Accessor, createEffect, createMemo, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { TradeControls } from '../trade-controls.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

interface TradeSources {
  readonly trade: TradeControls;
  readonly wiredChests: WiredChestControls;
}

interface CancelSource {
  readonly source: { readonly subscribe: (listener: () => void) => () => void };
  readonly isRunning: () => boolean;
  readonly send: () => void;
}

const cancelOnce = ({ isRunning, send, source }: CancelSource) => {
  let hasCancelled = false;
  onCleanup(
    source.subscribe(() => {
      if (!isRunning()) hasCancelled = false;
    }),
  );
  return (): void => {
    if (hasCancelled || !isRunning()) return;
    hasCancelled = true;
    send();
  };
};

export const followTrades = ({ trade, wiredChests }: TradeSources, section: Accessor<string>) => {
  const ownSide = followSource(trade.trade, (followedTrade) => followedTrade.ownSide);
  const partnerSide = followSource(trade.trade, (followedTrade) => followedTrade.partnerSide);
  const wiredTrade = followSource(wiredChests.chests, ({ content }) => content.trade);
  const isTrading = createMemo(() => partnerSide() !== undefined || wiredTrade() !== undefined);
  const cancelTrade = cancelOnce({
    source: trade.trade,
    isRunning: () => trade.trade.partnerSide !== undefined,
    send: trade.commands.cancel,
  });
  const cancelWiredTrade = cancelOnce({
    source: wiredChests.chests,
    isRunning: () => wiredChests.chests.content.trade !== undefined,
    send: wiredChests.trading.cancel,
  });
  createEffect(section, (chosen) => {
    if (chosen !== 'furniture') cancelWiredTrade();
  });
  onCleanup(() => {
    cancelTrade();
    cancelWiredTrade();
  });
  return {
    isTrading,
    ownSide,
    partnerSide,
    wiredTrade,
    cancelTrade,
    cancelWiredTrade,
  };
};
