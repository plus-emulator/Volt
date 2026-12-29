import type { Avatar } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import styles from './plant-breeding.module.css';

interface BreedingPlantProps {
  readonly plant: Avatar;
}

export const BreedingPlant = (props: BreedingPlantProps) => (
  <figure class={styles['plant']}>
    <strong>{props.plant.name}</strong>
    <span class={styles['preview']}>
      <Loading>
        <FigureImage avatar={props.plant} />
      </Loading>
    </span>
    <figcaption>
      Rarity Level {props.plant.plantRarity}
      <br />
      Owner: {props.plant.owner?.name}
    </figcaption>
  </figure>
);
