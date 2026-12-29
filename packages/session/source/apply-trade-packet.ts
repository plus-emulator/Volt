import type { Trade, TradeEnding } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { openTradeSide, readTradeSide } from './read-trade-side.ts';

const ENDINGS_BY_REASON: Readonly<Record<number, TradeEnding>> = {
  1: 'forbiddenInHotel',
  4: 'partnerUnavailable',
  6: 'forbiddenInRoom',
  7: 'alreadyTrading',
  8: 'partnerTrading',
};

const TRADE_PACKET_APPLIERS: PacketAppliers<Trade> = {
  tradeStarted: (trade, { firstAccountId, secondAccountId }) =>
    trade.changeSides([openTradeSide(firstAccountId), openTradeSide(secondAccountId)]),
  tradeChanged: (trade, { first, second }) => trade.changeSides([readTradeSide(first), readTradeSide(second)]),
  tradeAccepted: (trade, { acceptance, accountId }) => trade.markAcceptance(accountId, acceptance === 1),
  tradeAwaitsConfirmation: (trade) => trade.awaitConfirmation(),
  tradeCompleted: (trade) => trade.finish('completed'),
  tradeClosed: (trade) => trade.finish('cancelled'),
  tradeRefused: (trade, { reason }) => trade.refuse(ENDINGS_BY_REASON[reason] ?? 'partnerUnavailable'),
};

export const applyTradePacket = <Kind extends keyof PacketByKind>(
  trade: Trade,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => TRADE_PACKET_APPLIERS[kind]?.(trade, packet, performance.now());
