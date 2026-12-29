import type { SoundPlayer } from '@volt/sound';
import type { Music, Playback, Preferences, Song } from '@volt/world';

interface ConductorOptions {
  readonly music: Music;
  readonly preferences: Preferences;
  readonly player: SoundPlayer;
}

const PREPARATION_MILLISECONDS = 10_000;

export class SongConductor {
  readonly #options: ConductorOptions;
  #played: Playback | undefined;
  #preparationTimer: ReturnType<typeof setTimeout> | undefined;
  #endTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: ConductorOptions) {
    this.#options = options;
    options.music.subscribe(() => this.follow());
    options.preferences.subscribe(() => this.follow());
  }

  follow(): void {
    const { music, preferences } = this.#options;
    const playback = preferences.volumes.music > 0 ? music.playback : undefined;
    const song = playback && music.songs.get(playback.songId);
    if (song && playback) this.#play(song, playback);
    else if (this.#played) this.#stop();
  }

  #play(song: Song, playback: Playback): void {
    if (this.#played?.songId === playback.songId && this.#played.startedAt === playback.startedAt) return;
    const { music, player } = this.#options;
    this.#clearTimers();
    this.#played = playback;
    void player.playSong(song, playback.startedAt);
    const millisecondsLeft = playback.startedAt + song.milliseconds - performance.now();
    this.#preparationTimer = setTimeout(() => this.#prepareNext(), millisecondsLeft - PREPARATION_MILLISECONDS);
    this.#endTimer = setTimeout(() => music.playNext(), millisecondsLeft);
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
