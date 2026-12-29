import type { TradeSide } from '@volt/world';

interface TradeState {
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly isAwaitingConfirmation: boolean;
}

export const adviseTrader = ({ isAwaitingConfirmation, ownSide }: TradeState): string => {
  if (!isAwaitingConfirmation) return "Add the items you'd like to trade in the box below.";
  return ownSide.hasAccepted
    ? 'Waiting for other user to confirm the trade.'
    : 'WARNING: ensure the items displayed are the ones you agreed to trade.';
};

export const warnTrader = ({ ownSide, partnerSide }: TradeState): string | undefined => {
  if (ownSide.furniture.length > 0 && partnerSide.furniture.length === 0) {
    return 'The other Habbo has not put anything into trade. This might be a scamming attempt!';
  }
  return ownSide.credits > 0 || partnerSide.credits > 0
    ? "Any credit furni offered will be converted to credits in the recipient's purse!"
    : undefined;
};
