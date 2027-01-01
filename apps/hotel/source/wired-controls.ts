import type { WiredControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Player, PluginMessages, Room, Wired } from '@volt/world';
import { findPlayerAvatar } from '@volt/world';

interface WiredSources {
  readonly announcements: HotelSession['announcements'];
  readonly commands: HotelSession['panelCommands']['wired'];
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly room: Room;
  readonly wired: Wired;
  readonly trax: Pick<WiredControls, 'loadTraxPacks' | 'playTraxSample'>;
  readonly loadTexts: WiredControls['loadTexts'];
  readonly pictureArtUrl: string;
  readonly followLink: (link: string) => void;
}

export const createWiredControls = ({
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
  announce: (news) => announcements.add({ kind: 'wired', news }),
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
