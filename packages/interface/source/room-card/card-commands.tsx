import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followFavourite, MOST_FAVOURITES } from '../follow-favourite.ts';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import styles from './card-commands.module.css';

interface CardCommandProps {
  readonly icon: string;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

const CardCommand = (props: CardCommandProps) => (
  <button
    class={styles['command']}
    type="button"
    aria-pressed={props.isPressed ? 'true' : undefined}
    disabled={props.isDisabled}
    onClick={() => props.onPress()}
  >
    <span class={styles['icon']}>
      <ArtIcon name={props.icon} title="" />
    </span>
    {props.title}
  </button>
);

interface CardCommandsProps {
  readonly listing: RoomListing;
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

export const CardCommands = (props: CardCommandsProps) => {
  const { changeFavourite, chooseHomeRoom, navigator, openSettings, player, reportRoom } = props.controls;
  const { isFavourite, isFull, isHome } = followFavourite(navigator, () => props.listing.id);
  const isOwn = followSource(player, ({ details }) => details?.id === props.listing.ownerId);
  return (
    <div class={styles['commands']}>
      <CardCommand
        icon={isFavourite() ? 'favourite-chosen' : 'favourite'}
        title={isFull() ? `${MOST_FAVOURITES} favorites already` : 'Favorite'}
        isPressed={isFavourite()}
        isDisabled={isFull()}
        onPress={() => changeFavourite(props.listing.id, !isFavourite())}
      />
      <CardCommand
        icon={isHome() ? 'home-chosen' : 'home'}
        title="Home Room"
        isPressed={isHome()}
        onPress={() => {
          if (!isHome()) chooseHomeRoom(props.listing.id);
        }}
      />
      <Show
        when={isOwn()}
        fallback={
          <CardCommand
            icon="report"
            title="Report room"
            onPress={() => {
              props.onClose();
              reportRoom(props.listing.id);
            }}
          />
        }
      >
        <CardCommand
          icon="room-settings"
          title="Room settings"
          onPress={() => {
            props.onClose();
            openSettings(props.listing);
          }}
        />
      </Show>
    </div>
  );
};
