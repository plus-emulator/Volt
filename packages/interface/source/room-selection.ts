import type { Avatar, HolderReference } from '@volt/world';
import type { Accessor } from 'solid-js';
import type { SelectedFurniture } from './building-controls.ts';
import type { ScreenPoint } from './room-view.ts';

export interface Overlap extends ScreenPoint {
  readonly holders: readonly HolderReference[];
}

export interface RoomSelection {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly selectPlayer: (playerId: number) => void;
  readonly selectHolder: (holder: HolderReference) => void;
  readonly chooseHolder: (holder: HolderReference) => void;
  readonly overlap: Accessor<Overlap | undefined>;
  readonly closeOverlap: () => void;
  readonly pressed: Accessor<HolderReference | undefined>;
  readonly pointed: Accessor<HolderReference | undefined>;
  readonly isMenuOpen: Accessor<boolean>;
  readonly closeMenu: () => void;
  readonly deselect: () => void;
}
