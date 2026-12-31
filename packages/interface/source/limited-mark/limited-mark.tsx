import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './limited-mark.module.css';

export const LimitedMark = (props: { readonly serialNumber: number; readonly isAnimated?: boolean }) => {
  loadPanelArt('inventory');
  return (
    <span class={styles['mark']}>
      <span class={styles['metal']} data-animated={props.isAnimated ? '' : undefined} />
      <PlateNumber value={props.serialNumber} />
    </span>
  );
};
