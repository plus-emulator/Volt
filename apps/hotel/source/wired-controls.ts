import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Player, PluginMessages } from '@volt/world';

interface WiredSources {
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
}

export const createWiredControls = (
  commands: HotelSession['wired'],
  { player, pluginMessages }: WiredSources,
): WiredControls => ({
  wired: commands.wired,
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnFigure: () => player.details?.figure ?? '',
  readServerForms: () => pluginMessages.wiredForms,
});
