import { type CatalogueOffer, type CatalogueProduct, findSingleProduct } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, FurnitureTrait } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';

interface OfferFactsProps {
  readonly offer: CatalogueOffer;
  readonly text: string | undefined;
  readonly hasLimits: boolean;
  readonly building: Pick<BuildingControls, 'loadDescriptions' | 'loadTraits'>;
}

const findFurniture = (product: CatalogueProduct | undefined) =>
  product?.kind === 'floor' || product?.kind === 'wall' ? { kind: product.kind, typeId: product.typeId } : undefined;

export const OfferFacts = (props: OfferFactsProps) => {
  loadPanelArt('use-limits');
  const findDescription = createMemo(() => props.building.loadDescriptions());
  const findTrait = createMemo(() => props.building.loadTraits());
  const furniture = () => findFurniture(findSingleProduct(props.offer));
  const isLimited = (trait: FurnitureTrait): boolean => {
    const shown = furniture();
    return props.hasLimits && shown !== undefined && findTrait()(shown, trait);
  };
  const description = () => {
    const shown = furniture();
    return props.text ?? (shown && findDescription()(shown));
  };
  return (
    <>
      <small>{description()}</small>
      <Show when={isLimited('cannotTrade')}>
        <ArtIcon name="cannot-trade" title="" />
      </Show>
      <Show when={isLimited('cannotTrade') || isLimited('cannotRecycle')}>
        <ArtIcon name="cannot-recycle" title="" />
      </Show>
    </>
  );
};
