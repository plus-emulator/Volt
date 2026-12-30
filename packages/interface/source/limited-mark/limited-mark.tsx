import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './limited-mark.module.css';

export const LimitedMark = (props: { readonly serialNumber: number }) => {
  loadPanelArt('inventory');
  return (
    <span class={styles['mark']}>
      <PlateNumber value={props.serialNumber} />
    </span>
  );
};
