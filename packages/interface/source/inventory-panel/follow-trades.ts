import type { Trade } from '@volt/world';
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

const findSides = ({ ownSide, partnerSide }: Trade) => (ownSide && partnerSide ? { ownSide, partnerSide } : undefined);

export type TradeSides = NonNullable<ReturnType<typeof findSides>>;

export const followTrades = ({ trade, wiredChests }: TradeSources, section: Accessor<string>) => {
  const sides = followSource(trade.trade, findSides);
  const wiredTrade = followSource(wiredChests.chests, ({ content }) => content.trade);
  const isTrading = createMemo(() => sides() !== undefined || wiredTrade() !== undefined);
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
    sides,
    wiredTrade,
    controls: {
      trade: { ...trade, commands: { ...trade.commands, cancel: cancelTrade } },
      wiredChests: { ...wiredChests, trading: { ...wiredChests.trading, cancel: cancelWiredTrade } },
    },
  };
};
