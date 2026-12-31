import type { Announcements, Music, Playback } from '@volt/world';

const SHORTEST_ANNOUNCED_SONG = 8000;

export const announceSongs = (music: Music, announcements: Announcements): void => {
  let announced: Playback | undefined;
  const isAnnounced = ({ songId, startedAt }: Playback): boolean =>
    announced?.songId === songId && announced.startedAt === startedAt;
  music.subscribe(() => {
    const { playback, preview, songs } = music;
    if (!playback) announced = undefined;
    const song = playback && !preview && songs.get(playback.songId);
    if (!song || isAnnounced(playback) || song.milliseconds < SHORTEST_ANNOUNCED_SONG) return;
    if (playback.startedAt + song.milliseconds <= performance.now()) return;
    announced = playback;
    announcements.add({ kind: 'arrived', news: { kind: 'song', title: song.title, creator: song.creator } });
  });
};
