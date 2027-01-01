import type { PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';

export const createPreferenceControls = (sources: ControlSources): PreferenceControls => {
  const { arrowWalking, session, settings, stage, theme, world } = sources;
  const choosableUrl = `${settings.assetUrl}/packed/bubbles/choosable.txt`;
  return {
    arrowWalking,
    commands: session.panelCommands.preferences,
    clickThrough: stage.clickThrough,
    hasHiddenBubbles: stage.hasHiddenBubbles,
    preferences: world.preferences,
    theme,
    loadChoosableBubbles: keepText(choosableUrl, (text) => (text ? text.split('\n').map(Number) : [])),
  };
};
