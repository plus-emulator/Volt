import type { BuildingControls } from './building-controls.ts';
import type { ContentsControls } from './contents-controls.ts';
import type { CompanionControls } from './companion-controls.ts';
import type { EffectControls } from './effect-controls.ts';
import type { HabbiconControls } from './habbicon-controls.ts';
import type { MusicControls } from './music-controls.ts';
import type { NewThingsControls } from './new-things-controls.ts';
import type { PeopleControls } from './people-controls.ts';
import type { RoomPicking } from './room-picking.ts';
import type { RoomSelection } from './room-selection.ts';
import type { RoomView } from './room-view.ts';
import type { WiredControls } from './wired-controls.ts';

export interface RoomControls extends PeopleControls {
  readonly building: BuildingControls;
  readonly contents: ContentsControls;
  readonly companions: CompanionControls;
  readonly effects: EffectControls;
  readonly habbicons: HabbiconControls;
  readonly music: MusicControls;
  readonly newThings: NewThingsControls;
  readonly picking: RoomPicking;
  readonly selection: RoomSelection;
  readonly view: RoomView;
  readonly wired: WiredControls;
}
