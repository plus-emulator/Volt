import type { Trade } from '@volt/world';
import { type Accessor, createEffect, createMemo, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { TradeControls } from '../trade-controls.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

interface TradeSources {
  readonly trade: TradeControls;
  readonly wiredChests: WiredChestControls;
}

const findSides = ({ ownSide, partnerSide }: Trade) => (ownSide && partnerSide ? { ownSide, partnerSide } : undefined);

export type TradeSides = NonNullable<ReturnType<typeof findSides>>;

export const followTrades = ({ trade, wiredChests }: TradeSources, section: Accessor<string>) => {
  const sides = followSource(trade.trade, findSides);
  const wiredTrade = followSource(wiredChests.chests, ({ content }) => content.trade);
  const isTrading = createMemo(() => sides() !== undefined || wiredTrade() !== undefined);
  const cancelWiredTrade = (): void => {
    if (wiredChests.chests.content.trade) wiredChests.trading.cancel();
  };
  createEffect(section, (chosen) => {
    if (chosen !== 'furniture') cancelWiredTrade();
  });
  onCleanup(() => {
    if (trade.trade.partnerSide) trade.commands.cancel();
    cancelWiredTrade();
  });
  return { isTrading, sides, wiredTrade };
};
