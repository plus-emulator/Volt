import type { TradeSide } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface TradeState {
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly isAwaitingConfirmation: boolean;
}

export const adviseTrader = ({ isAwaitingConfirmation, ownSide }: TradeState): WindowTextKey => {
  if (!isAwaitingConfirmation) return 'inventory.trading.info.add';
  return ownSide.hasAccepted ? 'inventory.trading.info.waiting' : 'inventory.trading.info.confirm';
};

export const warnTrader = ({ ownSide, partnerSide }: TradeState): WindowTextKey | undefined => {
  if (ownSide.furniture.length > 0 && partnerSide.furniture.length === 0) {
    return 'inventory.trading.warning.other_not_offering';
  }
  return ownSide.credits > 0 || partnerSide.credits > 0 ? 'inventory.trading.warning.credits' : undefined;
};
