import type { Room } from '@volt/world';
import { lazy } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomPicking } from '../room-picking.ts';
import type { RoomSelection } from '../room-selection.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const AvatarChooser = lazy(() => import('../room-chooser/avatar-chooser.tsx'), { export: 'AvatarChooser' });
const FurnitureChooser = lazy(() => import('../room-chooser/furniture-chooser.tsx'), { export: 'FurnitureChooser' });

const OverlapMenu = lazy(() => import('../overlap-menu/overlap-menu.tsx'), { export: 'OverlapMenu' });

export interface ChooserSources extends PanelToggles {
  readonly building: BuildingControls;
  readonly picking: RoomPicking;
  readonly room: Room;
  readonly selection: RoomSelection;
}

export const OpenChoosers = (props: ChooserSources) => (
  <>
    <LoadedPanel isKeyed when={props.selection.overlap()}>
      {(overlap) => <OverlapMenu {...props} overlap={overlap()} />}
    </LoadedPanel>
    <OpenPanel opening={props.openPanels.get('avatars')}>
      <AvatarChooser room={props.room} selection={props.selection} onClose={() => props.onToggle('avatars')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('furniture')}>
      <FurnitureChooser {...props} onClose={() => props.onToggle('furniture')} />
    </OpenPanel>
  </>
);
