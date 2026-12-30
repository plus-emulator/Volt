import type { Player, Room } from '@volt/world';
import { lazy } from 'solid-js';
import type { EffectControls } from '../effect-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const EffectChooser = lazy(() => import('../effect-chooser/effect-chooser.tsx'), { export: 'EffectChooser' });

export interface OpenEffectsProps extends PanelToggles {
  readonly effects: EffectControls;
  readonly player: Player;
  readonly room: Room;
}

export const OpenEffects = (props: OpenEffectsProps) => (
  <OpenPanel opening={props.openPanels.get('effects')}>
    <EffectChooser
      controls={props.effects}
      player={props.player}
      room={props.room}
      onClose={() => props.onToggle('effects')}
    />
  </OpenPanel>
);
