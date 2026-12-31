import type { Breed } from '@volt/world';
import { createMemo, Show, useContext } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import type { PetNames } from '../companion-controls.ts';
import { PainterProvider } from '../painters.ts';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './pet-order.module.css';

export interface BreedChoiceProps {
  readonly breeds: readonly Breed[];
  readonly breed: Breed;
  readonly petNames: PetNames;
  readonly onChoose: (paletteNumber: number) => void;
}

const MOST_SWATCHES = 20;

export const BreedSwatches = (props: BreedChoiceProps) => {
  const { loadBreedColors } = useContext(PainterProvider);
  const typeId = createMemo(() => props.breed.typeId);
  const colors = createMemo(() => loadBreedColors(typeId()));
  const swatches = createMemo(() =>
    props.breeds.slice(0, MOST_SWATCHES).flatMap(({ breedNumber, paletteNumber }) => {
      const found = colors().get(paletteNumber);
      const name = props.petNames.nameBreed(typeId(), breedNumber);
      return found ? [{ id: String(paletteNumber), name, hexCode: found.first, secondHexCode: found.second }] : [];
    }),
  );
  return (
    <ColorChoice
      look="swatch"
      options={swatches()}
      chosenCode={String(props.breed.paletteNumber)}
      onChoose={(id) => props.onChoose(Number(id))}
    />
  );
};

export const BreedField = (props: BreedChoiceProps & { readonly title: string }) => (
  <Show when={props.breeds.length > 1}>
    <div class={styles['breed']}>
      <SelectField
        title={props.title}
        isTitleHidden
        options={props.breeds.map(({ breedNumber, paletteNumber, typeId }) => ({
          value: paletteNumber,
          title: props.petNames.nameBreed(typeId, breedNumber),
        }))}
        value={props.breed.paletteNumber}
        onChange={props.onChoose}
      />
    </div>
  </Show>
);
