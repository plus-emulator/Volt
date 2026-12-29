import type { PreferenceControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { addStylesheet } from './add-stylesheet.ts';

interface PreferenceSources {
  readonly session: HotelSession;
  readonly bubbleUrl: string;
}

export const createPreferenceControls = ({ bubbleUrl, session }: PreferenceSources): PreferenceControls => {
  const { preferences } = session;
  addStylesheet(`${bubbleUrl}/bubbles.css`);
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
