import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export interface Song {
  readonly id: number;
  readonly code: string;
  readonly title: string;
  readonly creator: string;
  readonly arrangement: string;
  readonly milliseconds: number;
}

export interface MusicTrack {
  readonly discId: number;
  readonly songId: number;
}

export interface Playlist {
  readonly capacity: number;
  readonly tracks: readonly MusicTrack[];
}

export interface Playback {
  readonly songId: number;
  readonly position: number;
  readonly nextSongId: number;
  readonly nextPosition: number;
  readonly startedAt: number;
}

export interface SongPreview {
  readonly songId: number;
  readonly startedAt: number;
  readonly endsAt: number;
  readonly hasBegun: boolean;
}

const PREVIEW_MILLISECONDS = 40_000;
const LONGEST_SKIPPED_INTRO = 15_000;
const TOLERATED_DRIFT_MILLISECONDS = 1000;

export class Music extends Subscribable {
  #songs: ReadonlyMap<number, Song> = new Map();
  readonly #askedSongIds = new Set<number>();
  #playlist: Playlist | undefined;
  #discs: readonly MusicTrack[] = [];
  #playback: Playback | undefined;
  #preview: SongPreview | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#clear();
    });
  }

  get songs(): ReadonlyMap<number, Song> {
    return this.#songs;
  }

  get playlist(): Playlist | undefined {
    return this.#playlist;
  }

  get discs(): readonly MusicTrack[] {
    return this.#discs;
  }

  get playback(): Playback | undefined {
    return this.#playback;
  }

  get preview(): SongPreview | undefined {
    return this.#preview;
  }

  describeSongs(songs: readonly Song[]): void {
    this.#songs = new Map([...this.#songs, ...songs.map((song) => [song.id, song] as const)]);
    this.announce();
  }

  listPlaylist(playlist: Playlist): void {
    this.#playlist = playlist;
    this.announce();
  }

  listDiscs(discs: readonly MusicTrack[]): void {
    this.#discs = discs;
    this.announce();
  }

  play(playback: Playback): void {
    const current = this.#playback;
    const isSameSong = current?.songId === playback.songId && current.position === playback.position;
    const isInTime = isSameSong && Math.abs(current.startedAt - playback.startedAt) < TOLERATED_DRIFT_MILLISECONDS;
    this.#playback = isInTime ? { ...playback, startedAt: current.startedAt } : playback;
    this.announce();
  }

  stop(): void {
    this.#playback = undefined;
    this.announce();
  }

  playNext(): void {
    const current = this.#playback;
    const song = current && this.#songs.get(current.songId);
    if (!song) return;
    this.#playback = {
      ...current,
      songId: current.nextSongId,
      position: current.nextPosition,
      startedAt: current.startedAt + song.milliseconds,
    };
    this.announce();
  }

  startPreview({ id, milliseconds }: Song, now: number): void {
    const skippedIntro = Math.min(LONGEST_SKIPPED_INTRO, Math.max(0, milliseconds - PREVIEW_MILLISECONDS));
    const startedAt = now - skippedIntro;
    const endsAt = Math.min(now + PREVIEW_MILLISECONDS, startedAt + milliseconds);
    this.#preview = { songId: id, startedAt, endsAt, hasBegun: false };
    this.announce();
  }

  beginPreview(preview: SongPreview): void {
    if (this.#preview !== preview) return;
    this.#preview = { ...preview, hasBegun: true };
    this.announce();
  }

  readonly endPreview = (): void => {
    if (!this.#preview) return;
    this.#preview = undefined;
    this.announce();
  };

  askForUnknownSongs(offeredSongId = 0): readonly number[] {
    const tracks = [...(this.#playlist?.tracks ?? []), ...this.#discs];
    const playedIds = this.#playback ? [this.#playback.songId, this.#playback.nextSongId] : [];
    const wantedIds = [...playedIds, ...tracks.map(({ songId }) => songId), offeredSongId];
    const unknownIds = new Set(wantedIds.filter((songId) => songId > 0)).difference(this.#askedSongIds);
    for (const songId of unknownIds) this.#askedSongIds.add(songId);
    return [...unknownIds];
  }

  #clear(): void {
    this.#songs = new Map();
    this.#askedSongIds.clear();
    this.#playlist = undefined;
    this.#discs = [];
    this.#preview = undefined;
    this.stop();
  }
}
