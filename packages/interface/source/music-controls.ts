import type { Music } from '@volt/world';

export interface MusicControls {
  readonly music: Music;
  readonly requestTracks: () => void;
  readonly requestDiscs: () => void;
  readonly requestOfferedSong: (songKey: string) => void;
  readonly play: (furnitureId: number, position: number) => void;
  readonly stop: (furnitureId: number) => void;
  readonly addDisc: (discId: number) => void;
  readonly removeDisc: (position: number) => void;
}
