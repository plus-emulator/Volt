import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './limited-plate.module.css';

interface LimitedPlateProps {
  readonly serialNumber: number;
  readonly seriesSize: number;
}

export const PlateNumber = (props: { readonly value: number }) => (
  <span class={styles['number']}>
    <For each={String(props.value).split('')} keyed={false}>
      {(digit) => <ArtIcon name={`limited-digit-${digit()}`} title={digit()} />}
    </For>
  </span>
);

export const LimitedPlate = (props: LimitedPlateProps) => (
  <p class={styles['plate']} title={`Limited edition: ${props.serialNumber} of ${props.seriesSize}`}>
    <PlateNumber value={props.serialNumber} />
    <PlateNumber value={props.seriesSize} />
  </p>
);
