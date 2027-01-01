import type { PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from './keep-loaded.ts';

export const createPreferenceControls = (sources: ControlSources): PreferenceControls => {
  const { arrowWalking, session, settings, stage, theme, world } = sources;
  const { preferences } = session.panelCommands;
  const choosableUrl = `${settings.assetUrl}/packed/bubbles/choosable.txt`;
  return {
    arrowWalking,
    clickThrough: stage.clickThrough,
    hasHiddenBubbles: stage.hasHiddenBubbles,
    preferences: world.preferences,
    theme,
    changeVolumes: preferences.changeVolumes,
    saveVolumes: preferences.saveVolumes,
    chooseOnlineNotice: preferences.chooseOnlineNotice,
    keepCameraStill: preferences.keepCameraStill,
    ignoreInvitations: preferences.ignoreInvitations,
    showFriendBar: preferences.showFriendBar,
    showRoomTools: preferences.showRoomTools,
    warnAboutScreens: preferences.warnAboutScreens,
    changeWired: preferences.changeWired,
    changeChatDisplay: preferences.changeChatDisplay,
    chooseTextSize: preferences.chooseTextSize,
    chooseBubbleStyle: preferences.chooseBubbleStyle,
    loadChoosableBubbles: keepText(choosableUrl, (text) => (text ? text.split('\n').map(Number) : [])),
  };
};
