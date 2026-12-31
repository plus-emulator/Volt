import type { TradeSide } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface TradeState {
  readonly ownSide: TradeSide;
  readonly isAwaitingConfirmation: boolean;
}

export const adviseTrader = ({ isAwaitingConfirmation, ownSide }: TradeState): WindowTextKey => {
  if (!isAwaitingConfirmation) return 'inventory.trading.info.add';
  return ownSide.hasAccepted ? 'inventory.trading.info.waiting' : 'inventory.trading.info.confirm';
};
