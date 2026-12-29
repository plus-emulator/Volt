import type { OwnedFurniture, TradeSide } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { PushButton } from '../push-button/push-button.tsx';

const MOST_IN_TRADE = 500;

interface OfferBrowserProps {
  readonly building: BuildingControls;
  readonly ownSide: TradeSide;
  readonly canOffer: ((furniture: OwnedFurniture) => boolean) | undefined;
  readonly onOffer: (furnitureIds: readonly number[]) => void;
}

export const OfferBrowser = (props: OfferBrowserProps) => {
  const offeredIds = createMemo(() => new Set(props.ownSide.furniture.map(({ id }) => id)));
  const offerFrom = ({ furniture }: FurnitureStack, amount: number): void =>
    props.onOffer(furniture.slice(0, Math.min(amount, MOST_IN_TRADE - offeredIds().size)).map(({ id }) => id));
  return (
    <FurnitureBrowser
      building={props.building}
      canShow={(owned) => owned.canTrade && !offeredIds().has(owned.id) && (props.canOffer?.(owned) ?? true)}
      onChoose={(stack) => offerFrom(stack, 1)}
    >
      {(stack) => (
        <>
          <PushButton onPress={() => offerFrom(stack(), 1)}>Offer</PushButton>
          <Show when={stack().furniture.length > 1}>
            <PushButton onPress={() => offerFrom(stack(), stack().furniture.length)}>Offer all</PushButton>
          </Show>
        </>
      )}
    </FurnitureBrowser>
  );
};
