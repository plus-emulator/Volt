import type { EffectControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { loadMessageTexts } from './message-texts.ts';

export const createEffectControls = ({ session, settings, world }: ControlSources): EffectControls => ({
  effects: world.effects,
  commands: session.panelCommands.effects,
  locateIcon: (effectId) => `${settings.imageUrl}/effects/fx_icon_${effectId}.png`,
  loadTitles: () => loadMessageTexts(`${settings.assetUrl}/packed/effect-titles.txt`),
});
