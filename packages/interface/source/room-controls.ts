import type { BuildingControls } from './building-controls.ts';
import type { ContentsControls } from './contents-controls.ts';
import type { PeopleControls } from './people-controls.ts';
import type { RoomSelection } from './room-selection.ts';
import type { RoomView } from './room-view.ts';

export interface RoomControls extends PeopleControls {
  readonly building: BuildingControls;
  readonly contents: ContentsControls;
  readonly selection: RoomSelection;
  readonly view: RoomView;
}
