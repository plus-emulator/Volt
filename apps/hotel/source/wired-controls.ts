import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Announcements, Groups, Player, PluginMessages, Preferences, Room, Wired } from '@volt/world';
import { findPlayerAvatar } from '@volt/world';

interface WiredSources {
  readonly announcements: Announcements;
  readonly groups: Groups;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly preferences: Preferences;
  readonly room: Room;
  readonly wired: Wired;
  readonly trax: Pick<WiredControls, 'loadTraxPacks' | 'playTraxSample'>;
  readonly loadCarriedItemTitles: WiredControls['loadCarriedItemTitles'];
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
    loadCarriedItemTitles,
    room,
    trax,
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
  showAlert: (title, text) =>
    announcements.add({ kind: 'message', topic: '', title, text, linkUrl: '', linkTitle: '' }),
  openMenu: (place) => followLink(`wiredmenu/${place}`),
  save: commands.save,
  refreshVariables: commands.refreshVariables,
  applySnapshot: commands.applySnapshot,
  shareAddons: commands.shareAddons,
  createKey: commands.createKey,
  readOwnAvatar: () => ({
    figure: player.details?.figure ?? '',
    carriedItemId: findPlayerAvatar(room.avatars, player.details?.id ?? 0)?.carriedItemId ?? 0,
  }),
  loadCarriedItemTitles,
  ...trax,
  readServerForms: () => pluginMessages.wiredForms,
});
