import type { OwnedFurniture } from '@volt/world';
import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import styles from './limited-plaque.module.css';

interface LimitedPlaqueProps {
  readonly edition: NonNullable<OwnedFurniture['limitedEdition']>;
}

export const LimitedPlaque = (props: LimitedPlaqueProps) => (
  <span
    class={styles['plaque']}
    title={`Limited edition: ${props.edition.serialNumber} of ${props.edition.seriesSize}`}
  >
    <PlateNumber value={props.edition.serialNumber} />
    <PlateNumber value={props.edition.seriesSize} />
  </span>
);
