import type { RoomSettingsDraft } from '@volt/world';

export interface SettingsPageProps {
  readonly draft: RoomSettingsDraft;
  readonly onChange: (part: Partial<RoomSettingsDraft>) => void;
}

export interface ClubPageProps extends SettingsPageProps {
  readonly isClubMember: boolean;
}
