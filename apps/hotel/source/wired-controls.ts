import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Player, PluginMessages, Wired } from '@volt/world';

interface WiredSources {
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly wired: Wired;
  readonly loadTexts: WiredControls['loadTexts'];
  readonly followLink: (link: string) => void;
}

export const createWiredControls = (
  commands: HotelSession['panelCommands']['wired'],
  { followLink, loadTexts, player, pluginMessages, wired }: WiredSources,
): WiredControls => ({
  wired,
  loadTexts,
  openMenu: (place) => followLink(`wiredmenu/${place}`),
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnFigure: () => player.details?.figure ?? '',
  readServerForms: () => pluginMessages.wiredForms,
});
