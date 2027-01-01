import type { MarketFurniture, MarketHistory } from '@volt/world';
import { type Accessor, createEffect } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { MarketplaceControls } from './marketplace-controls.ts';

export const followPriceHistory = (
  { commands, marketplace }: MarketplaceControls,
  furniture: Accessor<Pick<MarketFurniture, 'kind' | 'typeId'>>,
): Accessor<MarketHistory | undefined> => {
  const latest = followSource(marketplace, ({ history }) => history);
  createEffect(
    () => ({ kind: furniture().kind, typeId: furniture().typeId }),
    (shown) => commands.requestHistory(shown),
  );
  return () => {
    const { kind, typeId } = furniture();
    const history = latest();
    return history?.kind === kind && history.typeId === typeId ? history : undefined;
  };
};
