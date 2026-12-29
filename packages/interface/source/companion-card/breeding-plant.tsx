import type { Avatar } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './plant-breeding.module.css';

interface BreedingPlantProps {
  readonly plant: Avatar;
  readonly loadFigureImage: RoomView['loadFigureImage'];
}

export const BreedingPlant = (props: BreedingPlantProps) => (
  <figure class={styles['plant']}>
    <strong>{props.plant.name}</strong>
    <span class={styles['preview']}>
      <Loading>
        <FigureImage avatar={props.plant} loadFigureImage={props.loadFigureImage} />
      </Loading>
    </span>
    <figcaption>
      Rarity Level {props.plant.plantRarity}
      <br />
      Owner: {props.plant.owner?.name}
    </figcaption>
  </figure>
);
