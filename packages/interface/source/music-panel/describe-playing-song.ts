import type { Music } from '@volt/world';

export const describePlayingSong = ({ playback, songs }: Pick<Music, 'playback' | 'songs'>): string => {
  const song = songs.get(playback?.songId ?? 0);
  return song ? `Now playing ${song.title} by ${song.creator}` : 'No song is playing.';
};
