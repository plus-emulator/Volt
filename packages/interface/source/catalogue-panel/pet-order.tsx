import { type Breed, type CatalogueOffer, type CataloguePage, findPetSpecies, groomHorse } from '@volt/world';
import { createEffect, createMemo, createSignal, Show, useContext } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PainterProvider } from '../painters.ts';
import { loadPanelArt } from '../panel-art.ts';
import { type BreedChoiceProps, BreedField, BreedSwatches } from './breed-choice.tsx';
import offerStyles from './offer-browser.module.css';
import { useReplacedText } from '../text-replacing.ts';
import { PageText } from '../page-text/page-text.tsx';
import { hasDyes, listPetColors, WHITE } from './pet-colors.ts';
import styles from './pet-order.module.css';
import { paintOfferedPet, PetStage } from './pet-stage.tsx';
import { PetPurchaseBar } from './pet-purchase-bar.tsx';

interface PetOrderProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'catalogue' | 'companions' | 'links' | 'locateImage' | 'purse'
  >;
}

interface BreedOrderProps extends PetOrderProps {
  readonly breeds: readonly Breed[];
  readonly firstBreed: Breed;
}

interface PetChoiceProps extends Omit<PetOrderProps, 'offer'>, BreedChoiceProps {
  readonly isDyed: boolean;
  readonly breedName: string;
  readonly color: string;
  readonly onChooseColor: (hexCode: string) => void;
}

interface PetTextProps extends Pick<PetOrderProps, 'controls'> {
  readonly place: 'label' | 'hint';
  readonly text: string | undefined;
}

const PetText = (props: PetTextProps) => (
  <p class={styles[props.place]}>
    <PageText markup={props.text} links={props.controls.links} />
  </p>
);

const PetChoice = (props: PetChoiceProps) => {
  const showText = useReplacedText();
  return (
    <>
      <Show when={props.isDyed} fallback={<p class={styles['label']}>{props.breedName}</p>}>
        <PetText place="label" text={props.page.texts[2]} controls={props.controls} />
      </Show>
      <div class={[offerStyles['colors'], styles['colors']]}>
        <Show when={props.isDyed} fallback={<BreedSwatches {...props} />}>
          <ColorChoice
            look="swatch"
            options={listPetColors(props.breed.typeId)}
            chosenCode={props.color}
            onChoose={props.onChooseColor}
          />
        </Show>
      </div>
      <PetText place="hint" text={props.page.texts[3]} controls={props.controls} />
      <Show when={props.isDyed}>
        <BreedField {...props} title={showText(props.page.texts[3] ?? '')} />
      </Show>
    </>
  );
};

const BreedOrder = (props: BreedOrderProps) => {
  const { loadPetNames } = props.controls.companions;
  const { loadFigureImage } = useContext(PainterProvider);
  const petNames = createMemo(() => loadPetNames());
  const [breed, setBreed] = createSignal(() => props.firstBreed);
  const typeId = createMemo(() => breed().typeId);
  const [color, setColor] = createSignal(() => listPetColors(typeId())[0]?.hexCode ?? WHITE);
  const isDyed = () => hasDyes(typeId());
  const breedName = () => petNames().nameBreed(typeId(), breed().breedNumber);
  const figure = () => {
    const plainFigure = `${typeId()} ${breed().paletteNumber} ${color()}`;
    return findPetSpecies({ figure: plainFigure }) === 'horse' ? groomHorse(breed().paletteNumber) : plainFigure;
  };
  const chooseBreed = (paletteNumber: number): void => {
    setBreed((current) => props.breeds.find((entry) => entry.paletteNumber === paletteNumber) ?? current);
  };
  loadPanelArt('shop');
  return (
    <div class={styles['order']} data-dyed={isDyed() ? '' : undefined}>
      <PetStage figure={figure()} breedName={breedName()} offer={props.offer} controls={props.controls} />
      <PetChoice
        page={props.page}
        controls={props.controls}
        isDyed={isDyed()}
        breeds={props.breeds}
        breed={breed()}
        breedName={breedName()}
        petNames={petNames()}
        color={color()}
        onChoose={chooseBreed}
        onChooseColor={setColor}
      />
      <PetPurchaseBar
        page={props.page}
        offer={props.offer}
        controls={props.controls}
        nameTitle={props.page.texts[isDyed() ? 1 : 2]}
        typeName={petNames().nameType(typeId())}
        paint={() => paintOfferedPet(loadFigureImage, figure())}
        appearance={`${breed().paletteNumber}\n${color()}`}
      />
    </div>
  );
};

export const PetOrder = (props: PetOrderProps) => {
  const { catalogue, commands } = props.controls.catalogue;
  const breeds = followSource(catalogue, () => catalogue.findBreeds(props.offer.productCode));
  createEffect(
    () => props.offer.productCode,
    (productCode) => {
      if (!catalogue.findBreeds(productCode)) commands.requestBreeds(productCode);
    },
  );
  return (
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
  );
};
