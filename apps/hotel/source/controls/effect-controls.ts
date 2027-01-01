import type { EffectControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const nameEffectIcon = (effectId: number): string => `effects/fx_icon_${effectId}.png`;

export const createEffectControls = ({ locateImage, session, texts, world }: ControlSources): EffectControls => ({
  effects: world.effects,
  commands: session.panelCommands.effects,
  locateIcon: (effectId) => locateImage(nameEffectIcon(effectId)),
  loadTitles: texts.loadEffectTitles,
});
