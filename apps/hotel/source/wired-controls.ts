import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Groups, Player, PluginMessages, Wired } from '@volt/world';

interface WiredSources {
  readonly groups: Groups;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly wired: Wired;
  readonly loadTexts: WiredControls['loadTexts'];
  readonly pictureArtUrl: string;
  readonly followLink: (link: string) => void;
  readonly requestGroups: () => void;
}

export const createWiredControls = (
  commands: HotelSession['panelCommands']['wired'],
  { followLink, groups, loadTexts, pictureArtUrl, player, pluginMessages, requestGroups, wired }: WiredSources,
): WiredControls => ({
  wired,
  groups,
  requestGroups,
  loadTexts,
  pictureArtUrl,
  openMenu: (place) => followLink(`wiredmenu/${place}`),
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnFigure: () => player.details?.figure ?? '',
  readServerForms: () => pluginMessages.wiredForms,
});
