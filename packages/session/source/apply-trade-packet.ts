import type { TradeSide as TradeSideEntry } from '@volt/protocol';
import type { Trade, TradeEnding, TradeSide } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readGroupLook } from './read-group-look.ts';
import { readSeedRarity } from './read-seed-rarity.ts';

const ENDINGS_BY_REASON: Readonly<Record<number, TradeEnding>> = {
  1: 'forbiddenInHotel',
  4: 'partnerUnavailable',
  6: 'forbiddenInRoom',
  7: 'alreadyTrading',
  8: 'partnerTrading',
};

const openSide = (accountId: number): TradeSide => ({ accountId, furniture: [], credits: 0, hasAccepted: false });

const readSide = ({ accountId, credits, furniture }: TradeSideEntry): TradeSide => ({
  ...openSide(accountId),
  credits,
  furniture: furniture.map(({ canStack, category, id, kind, state, typeId }) => ({
    id,
    kind,
    typeId,
    category,
    state: state.value,
    wrapping: 0,
    groupLook: readGroupLook(state),
    seedRarity: readSeedRarity(state),
    canStack,
    canTrade: true,
    canSell: false,
    canRecycle: false,
  })),
});

const TRADE_PACKET_APPLIERS: PacketAppliers<Trade> = {
  tradeStarted: (trade, { firstAccountId, secondAccountId }) =>
    trade.changeSides([openSide(firstAccountId), openSide(secondAccountId)]),
  tradeChanged: (trade, { first, second }) => trade.changeSides([readSide(first), readSide(second)]),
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
