import type { PreferenceControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';

interface PreferenceSources {
  readonly session: HotelSession;
  readonly bubbleUrl: string;
}

const showBubbleArt = (bubbleUrl: string): void => {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = `${bubbleUrl}/bubbles.css`;
  document.head.append(sheet);
};

export const createPreferenceControls = ({ bubbleUrl, session }: PreferenceSources): PreferenceControls => {
  const { preferences } = session;
  showBubbleArt(bubbleUrl);
  return {
    preferences: preferences.preferences,
    saveVolumes: preferences.saveVolumes,
    chooseOnlineNotice: preferences.chooseOnlineNotice,
    ignoreInvitations: preferences.ignoreInvitations,
    changeChatDisplay: preferences.changeChatDisplay,
    chooseTextSize: preferences.chooseTextSize,
    chooseBubbleStyle: preferences.chooseBubbleStyle,
    loadChoosableBubbles: async () => {
      const response = await fetch(`${bubbleUrl}/choosable.txt`);
      return response.ok ? (await response.text()).split('\n').map(Number) : [];
    },
  };
};
