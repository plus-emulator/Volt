import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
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
const NEARLY_FULL_SHARE = 0.92;
const BUSY_SHARE = 0.5;

const describeCrowd = ({ capacity, playerCount }: RoomListing): string => {
  if (playerCount === 0) return 'empty';
  const share = capacity > 0 ? playerCount / capacity : 0;
  if (share >= NEARLY_FULL_SHARE) return 'nearlyFull';
  return share >= BUSY_SHARE ? 'busy' : 'quiet';
};

export const RoomRow = (props: RoomRowProps) => (
  <button class={styles['row']} type="button" title={props.listing.description} onClick={() => props.onEnter()}>
    <span
      class={styles['players']}
      data-crowd={describeCrowd(props.listing)}
      title={`${props.listing.playerCount} of ${props.listing.capacity} visitors`}
    >
      {props.listing.playerCount}
    </span>
    <Show when={props.hasPicture}>
      <RoomPicture roomId={props.listing.id} />
    </Show>
    <span class={styles['name']}>{props.listing.name}</span>
    <span class={styles['owner']}>{props.listing.ownerName}</span>
    <Show when={ACCESS_LABELS[props.listing.access]}>
      {(label) => <ArtIcon name={props.listing.access} title={label()} />}
    </Show>
  </button>
);
