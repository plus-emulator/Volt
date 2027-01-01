import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import styles from './card-heading.module.css';

interface CardHeadingProps {
  readonly listing: RoomListing;
  readonly controls: NavigatorControls;
}

export const CardHeading = (props: CardHeadingProps) => {
  const canSeePicture = followSource(props.controls.player, (player) => player.canUseCamera);
  return (
    <div class={styles['heading']}>
      <span class={styles['picture']}>
        <Show when={canSeePicture()}>
          <RoomPicture
            roomId={props.listing.id}
            picturePath={props.listing.picturePath}
            locatePicture={props.controls.locatePicture}
          />
        </Show>
        <Show when={props.listing.group}>
          {(group) => (
            <span class={styles['badge']}>
              <GroupBadgeImage code={group().badge} />
            </span>
          )}
        </Show>
      </span>
      <strong class={styles['name']}>{props.listing.name}</strong>
      <p class={styles['description']}>{props.listing.description}</p>
    </div>
  );
};
