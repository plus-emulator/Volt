import { loadPanelArt } from '../panel-art.ts';
import styles from './rarity-plate.module.css';

export const RarityPlate = (props: { readonly level: number }) => {
  loadPanelArt('companions');
  return <b class={styles['plate']}>{props.level}</b>;
};
