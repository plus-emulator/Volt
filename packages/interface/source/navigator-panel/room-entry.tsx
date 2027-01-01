import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { notePress } from '../panel/press-point.ts';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { findRowStyles } from './find-row-styles.ts';
import { PlayerCount } from './player-count.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface RoomEntryProps {
  readonly listing: RoomListing;
  readonly title: string;
  readonly hasPicture: boolean;
  readonly controls: Pick<HotelControls, 'locateImage' | 'navigator'>;
}

const ACCESS_TEXTS: Readonly<Partial<Record<RoomListing['access'], WindowTextKey>>> = {
  doorbell: 'navigator.door.mode.closed',
  password: 'navigator.door.mode.password',
  hidden: 'navigator.door.mode.invisible',
};

export const RoomEntry = (props: RoomEntryProps) => {
  const { locateImage: locatePicture } = props.controls;
  const { enterRoom, navigator } = props.controls.navigator;
  const readText = useWindowTexts();
  const styles = () => findRowStyles(props.hasPicture);
  const enter = (event: MouseEvent): void => {
    enterRoom(props.listing.id);
    if (navigator.lockedRoom) notePress(event);
  };
  return (
    <button class={styles()['entry']} type="button" title={readText('navigator.tooltip.go.to.room')} onClick={enter}>
      <Show when={props.hasPicture}>
        <span class={styles()['picture']}>
          <RoomPicture
            roomId={props.listing.id}
            picturePath={props.listing.picturePath}
            locatePicture={locatePicture}
          />
        </span>
      </Show>
      <span class={styles()['players']}>
        <PlayerCount listing={props.listing} />
      </span>
      <span class={styles()['name']}>{props.title}</span>
      <span class={styles()['owner']}>{props.listing.ownerName}</span>
      <Show when={ACCESS_TEXTS[props.listing.access]}>
        {(key) => (
          <span class={styles()['access']}>
            <ArtIcon name={props.listing.access} title={readText(key())} />
          </span>
        )}
      </Show>
      <Show when={props.listing.group}>
        {(group) => (
          <span class={styles()['group']}>
            <Show when={props.hasPicture} fallback={<ArtIcon name="group-room" title={`Room of ${group().name}`} />}>
              <GroupBadgeImage code={group().badge} />
            </Show>
          </span>
        )}
      </Show>
    </button>
  );
};
