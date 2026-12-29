import type { WiredRoomControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { WiredRoom } from '@volt/world';

export const createWiredRoomControls = (
  state: WiredRoom,
  commands: HotelSession['wired']['room'],
  assetUrl: string,
): WiredRoomControls => ({
  state,
  cinematic: commands.cinematic,
  labels: commands.labels,
  links: commands.links,
  rankings: commands.rankings,
  screens: commands.screens,
  chooseMenuEntry: commands.clicks.chooseMenuEntry,
  pictureArtUrl: `${assetUrl}/packed/pictures`,
});
