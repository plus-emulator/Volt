import type { PreferenceControls } from '@volt/interface';
import { addStylesheet } from './add-stylesheet.ts';
import { createArrowWalking } from './arrow-walking.ts';
import type { ControlSources } from './hotel-controls.ts';
import { createThemeControls } from './theme-controls.ts';

export const createPreferenceControls = (sources: ControlSources): PreferenceControls => {
  const { session, settings, stage, world } = sources;
  const { assetUrl, themes } = settings;
  const { preferences } = session.panelCommands;
  const bubbleUrl = `${assetUrl}/packed/bubbles`;
  addStylesheet(`${bubbleUrl}/bubbles.css`);
  return {
    arrowWalking: createArrowWalking(sources),
    clickThrough: stage.clickThrough,
    preferences: world.preferences,
    theme: createThemeControls(themes),
    saveVolumes: preferences.saveVolumes,
    chooseOnlineNotice: preferences.chooseOnlineNotice,
    keepCameraStill: preferences.keepCameraStill,
    ignoreInvitations: preferences.ignoreInvitations,
    showRoomTools: preferences.showRoomTools,
    warnAboutScreens: preferences.warnAboutScreens,
    hideWhispersFromWired: preferences.hideWhispersFromWired,
    switchPlayTest: preferences.switchPlayTest,
    changeChatDisplay: preferences.changeChatDisplay,
    chooseTextSize: preferences.chooseTextSize,
    chooseBubbleStyle: preferences.chooseBubbleStyle,
    loadChoosableBubbles: async () => {
      const response = await fetch(`${bubbleUrl}/choosable.txt`);
      return response.ok ? (await response.text()).split('\n').map(Number) : [];
    },
  };
};
