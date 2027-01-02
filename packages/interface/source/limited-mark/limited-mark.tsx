import { PlateNumber } from '../limited-plate/limited-plate.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './limited-mark.module.css';

export const LimitedMark = (props: { readonly value: number }) => {
  loadPanelArt('inventory');
  return (
    <span class={styles['mark']}>
      <span class={styles['metal']} />
      <PlateNumber value={props.value} />
    </span>
  );
};
