import type { WiredRoomControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { WiredRoom } from '@volt/world';

export const createWiredRoomControls = (
  snapshot: WiredRoom,
  commands: HotelSession['wired']['room'],
  assetUrl: string,
): WiredRoomControls => ({
  snapshot,
  cinematic: commands.cinematic,
  labels: commands.labels,
  links: commands.links,
  rankings: commands.rankings,
  screens: commands.screens,
  chooseMenuEntry: commands.clicks.chooseMenuEntry,
  pictureArtUrl: `${assetUrl}/packed/pictures`,
});
