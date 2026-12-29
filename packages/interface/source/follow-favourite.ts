import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { NavigatorControls } from './navigator-controls.ts';

interface FollowedFavourite {
  readonly isFavourite: Accessor<boolean>;
  readonly isHome: Accessor<boolean>;
  readonly isFull: Accessor<boolean>;
}

export const MOST_FAVOURITES = 30;

export const followFavourite = (
  navigator: NavigatorControls['navigator'],
  roomId: Accessor<number>,
): FollowedFavourite => {
  const favouriteIds = followSource(navigator, (source) => source.favouriteIds);
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
  const isFavourite = () => favouriteIds().has(roomId());
  return {
    isFavourite,
    isHome: () => homeRoomId() === roomId(),
    isFull: () => !isFavourite() && favouriteIds().size >= MOST_FAVOURITES,
  };
};
