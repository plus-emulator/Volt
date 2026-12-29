import type { Music } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyMusicPacket = createApplier<Music>({
  songsDescribed: (music, { songs }) => music.describeSongs(songs),
  playlistListed: (music, playlist) => music.listPlaylist(playlist),
  discsListed: (music, { tracks }) => music.listDiscs(tracks),
  songStarted: (music, { elapsedMilliseconds, nextPosition, nextSongId, position, songId }, now) => {
    if (position < 0) music.stop();
    else music.play({ songId, position, nextSongId, nextPosition, startedAt: now - elapsedMilliseconds });
  },
});
