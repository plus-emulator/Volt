import type { Announcements, Player, Trade } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import { openTradeSide, readTradeSide } from './read-trade-side.ts';

interface TradeWorld {
  readonly announcements: Announcements;
  readonly player: Player;
  readonly trade: Trade;
}

const FAILED_TRADE = 1;

export const applyTradePacket = createPanelApplier<TradeWorld>({
  tradeStarted: ({ trade }, { firstAccountId, secondAccountId }) =>
    trade.changeSides([openTradeSide(firstAccountId), openTradeSide(secondAccountId)]),
  tradeChanged: ({ trade }, { first, second }) => trade.changeSides([readTradeSide(first), readTradeSide(second)]),
  tradeAccepted: ({ trade }, { acceptance, accountId }) => trade.markAcceptance(accountId, acceptance === 1),
  tradeAwaitsConfirmation: ({ trade }) => trade.awaitConfirmation(),
  tradeCompleted: ({ announcements, trade }) => {
    trade.finish();
    announcements.add({ kind: 'tradeCompleted' });
  },
  tradeClosed: ({ announcements, player, trade }, { accountId, reason }) => {
    const isRunning = trade.ownSide !== undefined;
    trade.finish();
    if (isRunning && reason !== FAILED_TRADE && accountId !== player.details?.id) {
      announcements.add({ kind: 'tradeCancelled' });
    }
  },
  tradeRefused: ({ announcements }, { playerName, reason }) =>
    announcements.add({ kind: 'refused', action: 'trading', reason, playerName }),
});
