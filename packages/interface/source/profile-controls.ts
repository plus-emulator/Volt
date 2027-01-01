import type { Profile } from '@volt/world';

export interface ProfileControls {
  readonly profile: Profile;
  readonly open: (accountId: number) => void;
  readonly close: () => void;
  readonly changeFigure: () => void;
  readonly changeBadges: () => void;
  readonly requestRelationships: (accountId: number) => void;
}
