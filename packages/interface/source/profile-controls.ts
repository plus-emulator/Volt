import type { Profile } from '@volt/world';

export interface ProfileControls {
  readonly profile: Profile;
  readonly open: (accountId: number) => void;
  readonly requestRelationships: (accountId: number) => void;
}
