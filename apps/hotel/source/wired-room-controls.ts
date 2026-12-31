import type { WiredRoomControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { WiredRoom } from '@volt/world';

export const createWiredRoomControls = (
  snapshot: WiredRoom,
  { clicks, panelCommands, rankings }: HotelSession,
  { loadTexts, pictureArtUrl }: Pick<WiredRoomControls, 'loadTexts' | 'pictureArtUrl'>,
): WiredRoomControls => ({
  snapshot,
  loadTexts,
  cinematic: panelCommands.cinematic,
  labels: panelCommands.labels,
  links: panelCommands.links,
  rankings,
  screens: panelCommands.screens,
  chooseMenuEntry: clicks.chooseMenuEntry,
  pictureArtUrl,
});
