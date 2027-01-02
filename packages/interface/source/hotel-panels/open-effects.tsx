import { lazy } from 'solid-js';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from '../panel-names.ts';
import type { HotelControls } from '../hotel-controls.ts';

const EffectChooser = lazy(() => import('../effect-chooser/effect-chooser.tsx'), { export: 'EffectChooser' });

interface OpenEffectsProps extends PanelToggles {
  readonly controls: Pick<HotelControls, 'effects' | 'player' | 'room'>;
}

export const OpenEffects = (props: OpenEffectsProps) => (
  <OpenPanel name="effects" opening={props.openPanels.get('effects')}>
    <EffectChooser
      controls={props.controls.effects}
      player={props.controls.player}
      room={props.controls.room}
      onClose={() => props.onToggle('effects')}
    />
  </OpenPanel>
);
