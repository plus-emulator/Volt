import type { OwnedFurniture, TradeSide } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './trade-table.module.css';

const MOST_IN_TRADE = 500;

export interface OfferSources {
  readonly building: BuildingControls;
  readonly ownSide: TradeSide;
  readonly canOffer?: (furniture: OwnedFurniture) => boolean;
  readonly openPreview?: ProductPreviewOpener | undefined;
}

interface OfferBrowserProps extends OfferSources {
  readonly isLocked: boolean;
  readonly onOffer: (furnitureIds: readonly number[]) => void;
}

const findTradable = ({ furniture }: FurnitureStack): readonly OwnedFurniture[] =>
  furniture.filter(({ canTrade }) => canTrade);

export const OfferBrowser = (props: OfferBrowserProps) => {
  const readText = useWindowTexts();
  const [wanted, setWanted] = createSignal(1);
  const offeredIds = createMemo(() => new Set(props.ownSide.furniture.map(({ id }) => id)));
  const canShow = (owned: OwnedFurniture): boolean => !offeredIds().has(owned.id) && (props.canOffer?.(owned) ?? true);
  const offerFrom = (stack: FurnitureStack, amount: number): void => {
    const offered = findTradable(stack).slice(0, Math.min(amount, MOST_IN_TRADE - offeredIds().size));
    if (!props.isLocked && offered.length > 0) props.onOffer(offered.map(({ id }) => id));
  };
  const canOfferFrom = (stack: FurnitureStack): boolean => !props.isLocked && findTradable(stack).length > 0;
  return (
    <FurnitureBrowser
      building={props.building}
      canShow={canShow}
      loadTraits={props.building.loadTraits}
      loadClassifier={props.building.loadClassifier}
      openPreview={props.openPreview}
      onChoose={(stack) => offerFrom(stack, 1)}
    >
      {(stack) => {
        const mostOffered = () => Math.max(1, findTradable(stack()).length);
        return (
          <>
            <div class={styles['amount']}>
              <NumberInput
                label="How many"
                value={Math.min(wanted(), mostOffered())}
                least={1}
                most={mostOffered()}
                onChange={setWanted}
              />
              <PushButton
                label="Offer all"
                isDisabled={!canOfferFrom(stack())}
                onPress={() => offerFrom(stack(), MOST_IN_TRADE)}
              >
                All
              </PushButton>
            </div>
            <PushButton isDisabled={!canOfferFrom(stack())} onPress={() => offerFrom(stack(), wanted())}>
              {readText('inventory.trading.offer')}
            </PushButton>
          </>
        );
      }}
    </FurnitureBrowser>
  );
};
