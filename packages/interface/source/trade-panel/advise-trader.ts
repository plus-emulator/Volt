import type { TradeSide } from '@volt/world';

interface TradeState {
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly isAwaitingConfirmation: boolean;
}

const adviseOnOffers = ({ ownSide, partnerSide }: TradeState): string => {
  if (ownSide.furniture.length > 0 && partnerSide.furniture.length === 0) {
    return 'The other player has not put anything into trade. This might be a scamming attempt!';
  }
  return ownSide.credits > 0
    ? "Any credit furni offered will be converted to credits in the recipient's purse!"
    : "Add the items you'd like to trade in the box below.";
};

export const adviseTrader = (state: TradeState): string => {
  if (state.ownSide.hasAccepted) return 'Waiting for the other player to confirm the trade.';
  return state.isAwaitingConfirmation
    ? 'WARNING: ensure the items displayed are the ones you agreed to trade.'
    : adviseOnOffers(state);
};
