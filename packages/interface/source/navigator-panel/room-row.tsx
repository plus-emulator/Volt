import type { RoomListing } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomCard } from '../room-card/room-card.tsx';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import styles from './room-row.module.css';

interface RoomRowProps {
  readonly listing: RoomListing;
  readonly title: string;
  readonly hasPicture: boolean;
  readonly controls: NavigatorControls;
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

export const RoomRow = (props: RoomRowProps) => {
  const { enterRoom, locatePicture } = props.controls;
  const [isCardOpen, setIsCardOpen] = createSignal(false);
  return (
    <>
      <div class={styles['row']}>
        <button
          class={styles['entry']}
          type="button"
          title={props.listing.description}
          onClick={() => enterRoom(props.listing.id)}
        >
          <span
            class={styles['players']}
            data-crowd={describeCrowd(props.listing)}
            title={`${props.listing.playerCount} of ${props.listing.capacity} visitors`}
          >
            {props.listing.playerCount}
          </span>
          <Show when={props.hasPicture}>
            <RoomPicture
              roomId={props.listing.id}
              url={props.listing.picturePath && locatePicture(props.listing.picturePath)}
            />
          </Show>
          <span class={styles['name']}>{props.title}</span>
          <span class={styles['owner']}>{props.listing.ownerName}</span>
          <Show when={props.listing.group}>
            {(group) => <ArtIcon name="group-room" title={`Room of ${group().name}`} />}
          </Show>
          <Show when={ACCESS_LABELS[props.listing.access]}>
            {(label) => <ArtIcon name={props.listing.access} title={label()} />}
          </Show>
        </button>
        <button
          class={styles['about']}
          type="button"
          aria-label={`About ${props.listing.name}`}
          aria-pressed={isCardOpen() ? 'true' : 'false'}
          onClick={() => setIsCardOpen((isOpen) => !isOpen)}
        >
          <ArtIcon name="room-card" title="i" />
        </button>
      </div>
      <Show when={isCardOpen()}>
        <RoomCard listing={props.listing} controls={props.controls} />
      </Show>
    </>
  );
};
