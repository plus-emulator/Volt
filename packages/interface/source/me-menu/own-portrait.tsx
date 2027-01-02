import type { Player } from '@volt/world';
import { OwnFigure } from '../own-figure/own-figure.tsx';
import styles from './me-menu.module.css';

const FRONT_DIRECTION = 3;

export const OwnPortrait = (props: { readonly player: Player }) => (
  <span class={styles['face']} data-part="face">
    <span class={styles['portrait']}>
      <OwnFigure player={props.player} direction={FRONT_DIRECTION} />
    </span>
  </span>
);
