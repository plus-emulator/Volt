import type { OnlineNotice, Preferences } from '@volt/world';

export interface PreferenceControls {
  readonly preferences: Preferences;
  readonly saveVolumes: () => void;
  readonly chooseOnlineNotice: (onlineNotice: OnlineNotice) => void;
  readonly ignoreInvitations: (isIgnoring: boolean) => void;
}
