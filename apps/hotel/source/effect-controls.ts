import type { EffectControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createEffectControls = ({ session, settings, texts, world }: ControlSources): EffectControls => ({
  effects: world.effects,
  commands: session.panelCommands.effects,
  locateIcon: (effectId) => `${settings.imageUrl}/effects/fx_icon_${effectId}.png`,
  loadTitles: texts.loadEffectTitles,
});
