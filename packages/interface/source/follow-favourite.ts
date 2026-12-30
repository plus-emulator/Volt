import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { NavigatorControls } from './navigator-controls.ts';

interface FollowedFavourite {
  readonly isFavourite: Accessor<boolean>;
  readonly isHome: Accessor<boolean>;
}

export const followFavourite = (
  navigator: NavigatorControls['navigator'],
  roomId: Accessor<number>,
): FollowedFavourite => {
  const favouriteIds = followSource(navigator, (source) => source.favouriteIds);
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
  return {
    isFavourite: () => favouriteIds().has(roomId()),
    isHome: () => homeRoomId() === roomId(),
  };
};
