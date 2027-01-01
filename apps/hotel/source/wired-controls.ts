import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Announcements, Player, PluginMessages, Room, Wired } from '@volt/world';
import { findPlayerAvatar } from '@volt/world';

interface WiredSources {
  readonly announcements: Announcements;
  readonly commands: HotelSession['panelCommands']['wired'];
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly room: Room;
  readonly wired: Wired;
  readonly trax: Pick<WiredControls, 'loadTraxPacks' | 'playTraxSample'>;
  readonly loadTexts: WiredControls['loadTexts'];
  readonly pictureArtUrl: string;
  readonly announce: WiredControls['announce'];
  readonly followLink: (link: string) => void;
}

export const createWiredControls = ({
  announce,
  announcements,
  commands,
  followLink,
  loadTexts,
  pictureArtUrl,
  player,
  pluginMessages,
  room,
  trax,
  wired,
}: WiredSources): WiredControls => ({
  wired,
  commands,
  loadTexts,
  pictureArtUrl,
  announce,
  showAlert: (title, text) =>
    announcements.add({ kind: 'message', topic: '', title, text, linkUrl: '', linkTitle: '' }),
  openMenu: (place) => followLink(`wiredmenu/${place}`),
  readOwnAvatar: () => ({
    figure: player.details?.figure ?? '',
    carriedItemId: findPlayerAvatar(room.avatars, player.details?.id ?? 0)?.carriedItemId ?? 0,
  }),
  ...trax,
  readServerForms: () => pluginMessages.wiredForms,
});
