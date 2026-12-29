import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import styles from './room-row.module.css';

interface RoomRowProps {
  readonly listing: RoomListing;
  readonly hasPicture: boolean;
  readonly onEnter: () => void;
}

const ACCESS_LABELS: Readonly<Record<RoomListing['access'], string>> = {
  open: '',
  doorbell: 'Doorbell',
  password: 'Password',
  hidden: 'Hidden',
};

export const RoomRow = (props: RoomRowProps) => (
  <button class={styles['row']} type="button" title={props.listing.description} onClick={() => props.onEnter()}>
    <span class={styles['players']} data-occupied={props.listing.playerCount > 0 ? '' : undefined}>
      {props.listing.playerCount}/{props.listing.capacity}
    </span>
    <Show when={props.hasPicture}>
      <RoomPicture roomId={props.listing.id} />
    </Show>
    <span class={styles['name']}>{props.listing.name}</span>
    <span class={styles['owner']}>{ACCESS_LABELS[props.listing.access] || props.listing.ownerName}</span>
  </button>
);
