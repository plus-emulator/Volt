import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from '../panel-names.ts';

const AvatarChooser = lazy(() => import('../room-chooser/avatar-chooser.tsx'), { export: 'AvatarChooser' });
const FurnitureChooser = lazy(() => import('../room-chooser/furniture-chooser.tsx'), { export: 'FurnitureChooser' });

const OverlapMenu = lazy(() => import('../overlap-menu/overlap-menu.tsx'), { export: 'OverlapMenu' });

interface OpenChoosersProps extends PanelToggles {
  readonly controls: Pick<HotelControls, 'building' | 'picking' | 'room' | 'selection'>;
}

export const OpenChoosers = (props: OpenChoosersProps) => (
  <>
    <LoadedPanel isKeyed when={props.controls.selection.overlap()}>
      {(overlap) => <OverlapMenu controls={props.controls} overlap={overlap()} />}
    </LoadedPanel>
    <OpenPanel name="avatars" opening={props.openPanels.get('avatars')}>
      <AvatarChooser
        room={props.controls.room}
        selection={props.controls.selection}
        onClose={() => props.onToggle('avatars')}
      />
    </OpenPanel>
    <OpenPanel name="furniture" opening={props.openPanels.get('furniture')}>
      <FurnitureChooser controls={props.controls} onClose={() => props.onToggle('furniture')} />
    </OpenPanel>
  </>
);
