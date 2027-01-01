import type { Avatar } from '@volt/world';
import windowStyles from '../breeding-window/breeding-window.module.css';
import { PetFigure } from '../pet-figure/pet-figure.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './breeding-question.module.css';

interface BreedingPlantProps {
  readonly plant: Avatar;
}

export const BreedingPlant = (props: BreedingPlantProps) => {
  const readText = useWindowTexts();
  return (
    <figure class={[windowStyles['card'], styles['plant']]}>
      <strong>{props.plant.name}</strong>
      <span class={windowStyles['preview']}>
        <PetFigure pet={props.plant} />
      </span>
      <figcaption>
        <span>{readText('breedpets.widget.plant1.raritylevel', { level: props.plant.plantRarity })}</span>
        <span>{readText('breedpets.widget.plant1.description', { name: props.plant.owner?.name ?? '' })}</span>
      </figcaption>
    </figure>
  );
};
