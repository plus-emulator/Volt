import type { RoomSettingsDraft } from '@volt/world';

export interface SettingsDraft extends RoomSettingsDraft {
  readonly passwordAgain: string;
}

export type SettingsField = 'name' | 'password' | 'passwordAgain' | 'secondsToSleep' | 'secondsToIdleKick';

export interface SettingsPageProps {
  readonly draft: SettingsDraft;
  readonly isClubMember: boolean;
  readonly findError: (field: SettingsField) => string | undefined;
  readonly onType: (part: Partial<SettingsDraft>) => void;
  readonly onLeave: () => void;
  readonly onChange: (part: Partial<SettingsDraft>) => void;
  readonly onSwitch: (part: Partial<SettingsDraft>) => void;
}
