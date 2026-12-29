import type { BuildingControls } from './building-controls.ts';
import type { PeopleControls } from './people-controls.ts';
import type { RoomSelection } from './room-selection.ts';
import type { RoomView } from './room-view.ts';

export interface RoomControls extends PeopleControls {
  readonly building: BuildingControls;
  readonly selection: RoomSelection;
  readonly view: RoomView;
}
