import type { Song } from '@volt/world';
import type { MusicControls } from '../music-controls.ts';

export interface DiscListProps {
  readonly controls: MusicControls;
  readonly songs: ReadonlyMap<number, Song>;
  readonly chosenDiscId: number | undefined;
  readonly onChoose: (discId: number | undefined) => void;
}
