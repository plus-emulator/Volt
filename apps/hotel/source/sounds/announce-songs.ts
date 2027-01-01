import type { HotelSession } from '@volt/session';
import type { Playback } from '@volt/world';
import type { HotelMusic } from './open-sounds.ts';

const SHORTEST_ANNOUNCED_SONG = 8000;

export const announceSongs = ({ music, previewer }: HotelMusic, { add }: HotelSession['announcements']): void => {
  let announced: Playback | undefined;
  const isAnnounced = ({ songId, startedAt }: Playback): boolean =>
    announced?.songId === songId && announced.startedAt === startedAt;
  const announceSong = (): void => {
    const { playback, songs } = music;
    if (!playback) announced = undefined;
    const song = playback && !previewer.preview && songs.get(playback.songId);
    if (!song || isAnnounced(playback) || song.milliseconds < SHORTEST_ANNOUNCED_SONG) return;
    if (playback.startedAt + song.milliseconds <= performance.now()) return;
    announced = playback;
    add({ kind: 'arrived', news: { kind: 'song', title: song.title, creator: song.creator } });
  };
  music.subscribe(announceSong);
  previewer.subscribe(announceSong);
};
