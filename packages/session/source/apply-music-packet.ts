import type { Music } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const MUSIC_PACKET_APPLIERS: PacketAppliers<Music> = {
  songsDescribed: (music, { songs }) => music.describeSongs(songs),
  playlistListed: (music, playlist) => music.listPlaylist(playlist),
  discsListed: (music, { tracks }) => music.listDiscs(tracks),
  songStarted: (music, { elapsedMilliseconds, nextPosition, nextSongId, position, songId }, now) => {
    if (position < 0) music.stop();
    else music.play({ songId, position, nextSongId, nextPosition, startedAt: now - elapsedMilliseconds });
  },
};

export const applyMusicPacket = <Kind extends keyof PacketByKind>(
  music: Music,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => MUSIC_PACKET_APPLIERS[kind]?.(music, packet, performance.now());
