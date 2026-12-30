import type { Avatar } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './plant-breeding.module.css';

interface BreedingPlantProps {
  readonly plant: Avatar;
}

export const BreedingPlant = (props: BreedingPlantProps) => {
  const readText = useWindowTexts();
  return (
    <figure class={styles['plant']}>
      <strong>{props.plant.name}</strong>
      <span class={styles['preview']}>
        <Loading>
          <FigureImage avatar={props.plant} />
        </Loading>
      </span>
      <figcaption>
        {readText('breedpets.widget.plant1.raritylevel', { level: props.plant.plantRarity })}
        <br />
        {readText('breedpets.widget.plant1.description', { name: props.plant.owner?.name ?? '' })}
      </figcaption>
    </figure>
  );
};
