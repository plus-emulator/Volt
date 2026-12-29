import type { ArrowWalking, PreferenceControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { addStylesheet } from './add-stylesheet.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { createThemeControls } from './theme-controls.ts';

export const createPreferenceControls = (
  { preferences }: HotelSession,
  { assetUrl, themes }: HotelSettings,
  arrowWalking: ArrowWalking,
): PreferenceControls => {
  const bubbleUrl = `${assetUrl}/packed/bubbles`;
  addStylesheet(`${bubbleUrl}/bubbles.css`);
  return {
    arrowWalking,
    preferences: preferences.preferences,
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
