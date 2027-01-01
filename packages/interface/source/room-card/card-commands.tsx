import type { RoomListing } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followFavourite } from '../follow-favourite.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './card-commands.module.css';

interface CardCommandProps {
  readonly icon: string;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly onPress: () => void;
}

const CardCommand = (props: CardCommandProps) => (
  <button
    class={styles['command']}
    type="button"
    aria-pressed={props.isPressed ? 'true' : undefined}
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
  readonly controls: Pick<HotelControls, 'navigator' | 'player'>;
  readonly onClose: () => void;
}

export const CardCommands = (props: CardCommandsProps) => {
  const { player } = props.controls;
  const { changeFavourite, commands, navigator, openSettings, reportRoom } = props.controls.navigator;
  const readText = useWindowTexts();
  const { isFavourite, isHome } = followFavourite(navigator, () => props.listing.id);
  const isOwn = followSource(player, ({ details }) => details?.id === props.listing.ownerId);
  return (
    <div class={styles['commands']}>
      <CardCommand
        icon={isFavourite() ? 'favourite-chosen' : 'favourite'}
        title={readText('navigator.room.popup.room.info.favorite')}
        isPressed={isFavourite()}
        onPress={() => changeFavourite(props.listing.id, !isFavourite())}
      />
      <CardCommand
        icon={isHome() ? 'home-chosen' : 'home'}
        title={readText('navigator.room.popup.room.info.home')}
        isPressed={isHome()}
        onPress={() => {
          if (!isHome()) commands.chooseHomeRoom(props.listing.id);
        }}
      />
      <Show
        when={isOwn()}
        fallback={
          <CardCommand
            icon="report"
            title={readText('navigator.room.popup.report.room')}
            onPress={() => {
              props.onClose();
              reportRoom(props.listing);
            }}
          />
        }
      >
        <CardCommand
          icon="room-settings"
          title={readText('navigator.room.popup.info.room.settings')}
          onPress={() => {
            props.onClose();
            openSettings(props.listing);
          }}
        />
      </Show>
    </div>
  );
};
