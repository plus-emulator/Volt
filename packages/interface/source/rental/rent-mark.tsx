import type { Rental } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import styles from './rent-mark.module.css';

const ENDING_SECONDS = 172_800;

const findPhase = ({ endsAt }: Rental): 'waiting' | 'started' | 'ending' => {
  if (endsAt === undefined) return 'waiting';
  return endsAt - performance.now() < ENDING_SECONDS * MILLISECONDS_PER_SECOND ? 'ending' : 'started';
};

export const RentMark = (props: { readonly rental: Rental }) => (
  <span class={styles['mark']}>
    <ArtIcon name={`rent-${findPhase(props.rental)}`} title="" />
  </span>
);
