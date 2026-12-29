import type { ThemeControls } from './theme-controls.ts';
import type { ChatDisplay, OnlineNotice, Preferences } from '@volt/world';

export interface PreferenceControls {
  readonly preferences: Preferences;
  readonly theme: ThemeControls;
  readonly saveVolumes: () => void;
  readonly chooseOnlineNotice: (onlineNotice: OnlineNotice) => void;
  readonly changeChatDisplay: (change: Partial<Omit<ChatDisplay, 'textSize'>>) => void;
  readonly chooseTextSize: (textSize: number) => void;
  readonly chooseBubbleStyle: (bubbleStyle: number) => void;
  readonly loadChoosableBubbles: () => Promise<readonly number[]>;
  readonly keepCameraStill: (isStill: boolean) => void;
  readonly switchPlayTest: (isPlayTest: boolean) => void;
  readonly ignoreInvitations: (isIgnoring: boolean) => void;
}
