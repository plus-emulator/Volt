import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Announcements, Groups, Player, PluginMessages, Preferences, Wired } from '@volt/world';

interface WiredSources {
  readonly announcements: Announcements;
  readonly groups: Groups;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly preferences: Preferences;
  readonly wired: Wired;
  readonly loadTexts: WiredControls['loadTexts'];
  readonly pictureArtUrl: string;
  readonly followLink: (link: string) => void;
  readonly requestGroups: () => void;
}

export const createWiredControls = (
  commands: HotelSession['panelCommands']['wired'],
  {
    announcements,
    followLink,
    groups,
    loadTexts,
    pictureArtUrl,
    player,
    pluginMessages,
    preferences,
    requestGroups,
    wired,
  }: WiredSources,
): WiredControls => ({
  wired,
  groups,
  preferences,
  requestGroups,
  loadTexts,
  pictureArtUrl,
  announce: (result) => announcements.add({ kind: 'wiredEdited', result }),
  openMenu: (place) => followLink(`wiredmenu/${place}`),
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnFigure: () => player.details?.figure ?? '',
  readServerForms: () => pluginMessages.wiredForms,
});
