import { isRoomOwner, type RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { followSource } from '../follow-source.ts';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-summary.module.css';
import type { RoomSummaryProps } from './room-summary.tsx';

interface SummaryPictureProps extends RoomSummaryProps {
  readonly listing: RoomListing;
}

export const SummaryPicture = (props: SummaryPictureProps) => {
  const text = useWindowTexts();
  const { locatePicture } = props.navigation;
  const canUseCamera = followSource(props.player, (player) => player.canUseCamera);
  return (
    <Show when={canUseCamera()}>
      <div class={styles['picture']}>
        <RoomPicture
          roomId={props.listing.id}
          url={props.listing.picturePath && locatePicture(props.listing.picturePath)}
        />
        <Show when={isRoomOwner(props)}>
          <span class={styles['camera']}>
            <ArtButton
              icon="room-camera"
              title="◉"
              label={text('tooltip.navigator.room.info.add.thumbnail')}
              onPress={props.onOpenCamera}
            />
          </span>
        </Show>
      </div>
    </Show>
  );
};
