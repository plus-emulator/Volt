import type { HotelSession } from '@volt/session';
import type { SongPreview, SoundPlayer } from '@volt/sound';
import type { Playback, Preferences, Song } from '@volt/world';
import type { HotelMusic } from './open-sounds.ts';

interface ConductorOptions extends HotelMusic {
  readonly announcements: HotelSession['announcements'];
  readonly preferences: Preferences;
  readonly player: SoundPlayer;
}

const PREPARATION_MILLISECONDS = 10_000;

export class SongConductor {
  readonly #options: ConductorOptions;
  #played: Playback | SongPreview | undefined;
  #preparationTimer: ReturnType<typeof setTimeout> | undefined;
  #endTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: ConductorOptions) {
    this.#options = options;
    options.music.subscribe(() => this.follow());
    options.previewer.subscribe(() => this.follow());
    options.preferences.subscribe(() => this.follow());
  }

  follow(): void {
    const { music, preferences, previewer } = this.#options;
    const isSilent = preferences.volumes.music === 0;
    if (isSilent && previewer.preview) this.#refusePreview();
    const playback = previewer.preview ?? music.playback;
    const song = playback && music.songs.get(playback.songId);
    if (!isSilent && song) this.#play(song, playback);
    else if (this.#played) this.#stop();
  }

  #refusePreview(): void {
    const { announcements, previewer } = this.#options;
    const text = 'Turn up the music in Settings to hear this song.';
    announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
    previewer.end();
  }

  #play(song: Song, playback: Playback | SongPreview): void {
    if (this.#played?.songId === playback.songId && this.#played.startedAt === playback.startedAt) return;
    this.#clearTimers();
    this.#played = playback;
    const beginning = this.#options.player.playSong(song, playback);
    if ('endsAt' in playback) void this.#followPreview(playback, beginning);
    else this.#followSong(song, playback);
  }

  async #followPreview(preview: SongPreview, beginning: Promise<void>): Promise<void> {
    const { previewer } = this.#options;
    this.#endTimer = setTimeout(previewer.end, preview.endsAt - performance.now());
    await beginning;
    previewer.begin(preview);
  }

  #followSong(song: Song, playback: Playback): void {
    const millisecondsLeft = playback.startedAt + song.milliseconds - performance.now();
    this.#preparationTimer = setTimeout(() => this.#prepareNext(), millisecondsLeft - PREPARATION_MILLISECONDS);
    this.#endTimer = setTimeout(this.#options.commands.playNext, millisecondsLeft);
  }

  #prepareNext(): void {
    const { music, player } = this.#options;
    const nextSong = music.playback && music.songs.get(music.playback.nextSongId);
    if (nextSong) player.prepareSong(nextSong);
  }

  #stop(): void {
    this.#clearTimers();
    this.#played = undefined;
    this.#options.player.stopSong();
  }

  #clearTimers(): void {
    clearTimeout(this.#preparationTimer);
    clearTimeout(this.#endTimer);
  }
}
