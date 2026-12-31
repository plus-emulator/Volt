import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './card-owners.module.css';

interface CardOwnersProps {
  readonly listing: RoomListing;
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

export const CardOwners = (props: CardOwnersProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['owners']}>
      <Show when={props.listing.hasKnownOwner}>
        <button
          class={styles['owner']}
          type="button"
          title={readText('navigator.tooltip.roominfo.owner')}
          onClick={() => {
            props.onClose();
            props.controls.openProfile(props.listing.ownerId);
          }}
        >
          <ArtIcon name="friend-profile" title="" />
          <span class={styles['name']}>{props.listing.ownerName}</span>
        </button>
      </Show>
      <Show when={props.listing.group}>
        {(group) => (
          <button
            class={styles['group']}
            type="button"
            title={readText('navigator.tooltip.groupinfo.owner')}
            onClick={() => {
              props.onClose();
              props.controls.groups.commands.open(group().id);
            }}
          >
            <ArtIcon name="group-room" title="" />
            <span class={styles['name']}>{group().name}</span>
          </button>
        )}
      </Show>
    </div>
  );
};
