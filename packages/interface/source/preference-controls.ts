import type { Preferences } from '@volt/world';

export interface PreferenceControls {
  readonly preferences: Preferences;
  readonly saveVolumes: () => void;
  readonly ignoreInvitations: (isIgnoring: boolean) => void;
}
