import type { TradeSide } from '@volt/world';

interface TradeState {
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly isAwaitingConfirmation: boolean;
}

export const adviseTrader = ({ isAwaitingConfirmation, ownSide }: TradeState): string => {
  if (!isAwaitingConfirmation) return 'Choose above what you want to give.';
  return ownSide.hasAccepted
    ? 'You confirmed. The other player still has to.'
    : 'Look again: is this what you both agreed on?';
};

export const warnTrader = ({ ownSide, partnerSide }: TradeState): string | undefined => {
  if (ownSide.furniture.length > 0 && partnerSide.furniture.length === 0) {
    return 'You give something and get nothing back. Is that what you want?';
  }
  return ownSide.credits > 0 || partnerSide.credits > 0
    ? 'Credit furniture turns into credits for the player who gets it.'
    : undefined;
};
