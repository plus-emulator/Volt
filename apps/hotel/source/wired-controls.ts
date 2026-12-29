import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Player } from '@volt/world';

export const createWiredControls = (commands: HotelSession['wired'], player: Player): WiredControls => ({
  wired: commands.wired,
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnFigure: () => player.details?.figure ?? '',
});
