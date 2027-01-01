import type { Music, Song } from '@volt/world';

interface MusicCommands {
  readonly requestTracks: () => void;
  readonly requestDiscs: () => void;
  readonly requestOfferedSong: (songKey: string) => void;
  readonly play: (furnitureId: number, position: number) => void;
  readonly stop: (furnitureId: number) => void;
  readonly addDisc: (discId: number) => void;
  readonly removeDisc: (position: number) => void;
}

export interface SongPreviewer {
  readonly preview: { readonly songId: number; readonly hasBegun: boolean } | undefined;
  readonly start: (song: Song) => void;
  readonly end: () => void;
  readonly subscribe: (listener: () => void) => () => void;
}

export interface MusicControls {
  readonly music: Music;
  readonly commands: MusicCommands;
  readonly previewer: SongPreviewer;
}
