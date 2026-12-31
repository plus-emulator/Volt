import type { Song } from '@volt/world';

export const findSong = (songs: ReadonlyMap<number, Song>, songKey: string): Song | undefined =>
  songs.get(Number(songKey)) ?? songs.values().find(({ code }) => code === songKey);
