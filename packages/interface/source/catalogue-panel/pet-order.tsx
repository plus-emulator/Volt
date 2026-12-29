import type { Breed, CatalogueOffer, CataloguePage } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ColorChoice, type ColorChoiceProps } from '../color-choice/color-choice.tsx';
import { FigureGrid } from '../figure-grid/figure-grid.tsx';
import { followSource } from '../follow-source.ts';
import { OfferPreview } from './offer-preview.tsx';
import { listPetColors } from './pet-colors.ts';
import styles from './pet-order.module.css';
import { PetPurchaseBar } from './pet-purchase-bar.tsx';

interface PetOrderProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

interface BreedOrderProps extends PetOrderProps {
  readonly breeds: readonly Breed[];
  readonly firstBreed: Breed;
}

const PetColors = (props: ColorChoiceProps) => (
  <Show when={props.options.length > 1}>
    <div class={styles['colors']}>
      <ColorChoice {...props} />
    </div>
  </Show>
);

const BreedOrder = (props: BreedOrderProps) => {
  const { loadFigureImage, loadPetNames } = props.controls;
  const petNames = createMemo(() => loadPetNames());
  const [breed, setBreed] = createSignal(() => props.firstBreed);
  const colors = createMemo(() => listPetColors(breed().typeId));
  const [color, setColor] = createSignal(() => colors()[0]?.hexCode ?? '');
  const figures = createMemo(() =>
    props.breeds.map(({ breedNumber, paletteNumber, typeId }) => ({
      kind: 'pet' as const,
      id: paletteNumber,
      name: petNames().nameBreed(typeId, breedNumber),
      figure: `${typeId} ${paletteNumber} ${color()}`,
    })),
  );
  const chosenFigure = () => figures().find(({ id }) => id === breed().paletteNumber);
  const previewOffer = createMemo(() => ({
    ...props.offer,
    products: props.offer.products.map((product) => ({ ...product, variant: chosenFigure()?.figure ?? '' })),
  }));
  const chooseBreed = (paletteNumber: number): void => {
    setBreed((current) => props.breeds.find((entry) => entry.paletteNumber === paletteNumber) ?? current);
  };

  return (
    <>
      <OfferPreview
        offer={previewOffer()}
        description={{ title: chosenFigure()?.name ?? '', text: petNames().nameType(breed().typeId), iconUrl: '' }}
        controls={props.controls}
      />
      <div class={styles['breeds']}>
        <FigureGrid
          figures={figures()}
          selectedId={breed().paletteNumber}
          loadFigureImage={loadFigureImage}
          onSelect={chooseBreed}
        />
      </div>
      <PetColors options={colors()} chosenCode={color()} onChoose={setColor} />
      <PetPurchaseBar
        page={props.page}
        offer={props.offer}
        controls={props.controls}
        appearance={`${breed().paletteNumber}\n${color()}`}
      />
    </>
  );
};

export const PetOrder = (props: PetOrderProps) => {
  const { catalogue, requestBreeds } = props.controls;
  const breeds = followSource(catalogue, () => catalogue.findBreeds(props.offer.productCode));
  createEffect(
    () => props.offer.productCode,
    (productCode) => {
      if (!catalogue.findBreeds(productCode)) requestBreeds(productCode);
    },
  );
  return (
    <div class={styles['order']}>
      <Show when={breeds()?.[0]} keyed>
        {(firstBreed) => (
          <BreedOrder
            page={props.page}
            offer={props.offer}
            controls={props.controls}
            breeds={breeds() ?? []}
            firstBreed={firstBreed}
          />
        )}
      </Show>
    </div>
  );
};
