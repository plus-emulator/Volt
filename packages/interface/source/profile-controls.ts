import type { Profile } from '@volt/world';

interface ProfileCommands {
  readonly open: (accountId: number) => void;
  readonly close: () => void;
  readonly requestRelationships: (accountId: number) => void;
}

export interface ProfileControls {
  readonly profile: Profile;
  readonly commands: ProfileCommands;
}
