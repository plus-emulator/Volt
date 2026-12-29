import type { Room } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { BuildingControls } from '../building-controls.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { PanelToggles } from './panel-names.ts';

const AvatarChooser = lazy(() => import('../room-chooser/avatar-chooser.tsx'), { export: 'AvatarChooser' });
const FurnitureChooser = lazy(() => import('../room-chooser/furniture-chooser.tsx'), { export: 'FurnitureChooser' });

export interface ChooserSources extends PanelToggles {
  readonly building: BuildingControls;
  readonly picking: RoomPicking;
  readonly room: Room;
  readonly selection: RoomSelection;
}

export const OpenChoosers = (props: ChooserSources) => (
  <>
    <LoadedPanel>
      <Show when={props.openPanels.has('avatars')}>
        <AvatarChooser room={props.room} selection={props.selection} onClose={() => props.onToggle('avatars')} />
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.openPanels.has('furniture')}>
        <FurnitureChooser {...props} onClose={() => props.onToggle('furniture')} />
      </Show>
    </LoadedPanel>
  </>
);
