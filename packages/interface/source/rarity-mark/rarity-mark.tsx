import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './rarity-mark.module.css';

export const RarityMark = (props: { readonly level: number }) => {
  loadPanelArt('inventory');
  return (
    <span class={styles['mark']}>
      <PlateNumber value={props.level} />
    </span>
  );
};
