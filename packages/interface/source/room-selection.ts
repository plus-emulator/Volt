import type { Avatar } from '@volt/world';
import type { Accessor } from 'solid-js';
import type { SelectedFurniture } from './building-controls.ts';

export interface RoomSelection {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly selectPlayer: (playerId: number) => void;
  readonly deselect: () => void;
}
