import type { RoomListing } from '@volt/world';
import styles from './player-count.module.css';

const NEARLY_FULL_SHARE = 0.92;
const BUSY_SHARE = 0.5;

const describeCrowd = ({ capacity, playerCount }: RoomListing): string => {
  if (playerCount === 0) return 'empty';
  const share = capacity > 0 ? playerCount / capacity : 0;
  if (share >= NEARLY_FULL_SHARE) return 'nearlyFull';
  return share >= BUSY_SHARE ? 'busy' : 'quiet';
};

export const PlayerCount = (props: { readonly listing: RoomListing }) => (
  <span
    class={styles['count']}
    data-crowd={describeCrowd(props.listing)}
    title={`${props.listing.playerCount} of ${props.listing.capacity} visitors`}
  >
    {props.listing.playerCount}
  </span>
);
