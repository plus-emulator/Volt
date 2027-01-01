import type { Accessor } from 'solid-js';
import type { ThemeControls } from './theme-controls.ts';
import type { ChatDisplay, OnlineNotice, Preferences, Volumes, WiredPreferences } from '@volt/world';

export interface KeptSwitch {
  readonly isOn: Accessor<boolean>;
  readonly turn: (isOn: boolean) => void;
}

export interface PreferenceControls {
  readonly arrowWalking: KeptSwitch;
  readonly clickThrough: KeptSwitch;
  readonly hasHiddenBubbles: Accessor<boolean>;
  readonly preferences: Preferences;
  readonly theme: ThemeControls;
  readonly changeVolumes: (volumes: Partial<Volumes>) => void;
  readonly saveVolumes: () => void;
  readonly chooseOnlineNotice: (onlineNotice: OnlineNotice) => void;
  readonly changeChatDisplay: (change: Partial<Omit<ChatDisplay, 'textSize'>>) => void;
  readonly chooseTextSize: (textSize: number) => void;
  readonly chooseBubbleStyle: (bubbleStyle: number) => void;
  readonly loadChoosableBubbles: () => Promise<readonly number[]>;
  readonly keepCameraStill: (isStill: boolean) => void;
  readonly showFriendBar: (isShown: boolean) => void;
  readonly showRoomTools: (isShown: boolean) => void;
  readonly warnAboutScreens: (isWarning: boolean) => void;
  readonly changeWired: (change: Partial<WiredPreferences>) => void;
  readonly ignoreInvitations: (isIgnoring: boolean) => void;
}
