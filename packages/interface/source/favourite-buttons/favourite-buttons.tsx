import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './favourite-buttons.module.css';

interface FavouriteButtonsProps {
  readonly navigation: NavigatorControls;
  readonly roomId: number;
}

const MOST_FAVOURITES = 30;

export const FavouriteButtons = (props: FavouriteButtonsProps) => {
  const { navigator } = props.navigation;
  const favouriteIds = followSource(navigator, (source) => source.favouriteIds);
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
  const isFavourite = () => favouriteIds().has(props.roomId);
  const isHome = () => homeRoomId() === props.roomId;
  const isFull = () => !isFavourite() && favouriteIds().size >= MOST_FAVOURITES;
  return (
    <div class={styles['buttons']}>
      <PushButton
        isPressed={isFavourite()}
        isDisabled={isFull()}
        onPress={() => props.navigation.changeFavourite(props.roomId, !isFavourite())}
      >
        <ArtIcon name={isFavourite() ? 'favourite-chosen' : 'favourite'} title="" />{' '}
        {isFull() ? `You have ${MOST_FAVOURITES} favourites already` : 'Favourite'}
      </PushButton>
      <PushButton
        isPressed={isHome()}
        isDisabled={isHome()}
        onPress={() => props.navigation.chooseHomeRoom(props.roomId)}
      >
        <ArtIcon name={isHome() ? 'home-chosen' : 'home'} title="" />{' '}
        {isHome() ? 'Your home room' : 'Make this your home'}
      </PushButton>
    </div>
  );
};
