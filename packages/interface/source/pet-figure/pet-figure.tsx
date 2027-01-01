import { type Avatar, choosePlantPosture } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import styles from './pet-figure.module.css';

export const PetFigure = (props: { readonly pet: Avatar }) => (
  <span class={styles['pet']}>
    <Loading>
      <FigureImage avatar={props.pet} petPosture={choosePlantPosture(props.pet)} />
    </Loading>
  </span>
);
