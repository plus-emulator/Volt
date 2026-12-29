import type { Ownership, RoomSettingsDraft } from '@volt/world';

export interface OwnershipControls {
  readonly ownership: Ownership;
  readonly openSettings: () => void;
  readonly requestSettings: () => void;
  readonly saveSettings: (draft: RoomSettingsDraft) => void;
  readonly deleteRoom: () => void;
  readonly requestRightsHolders: () => void;
  readonly removeRights: (accountId: number) => void;
  readonly removeAllRights: () => void;
  readonly requestBannedPlayers: () => void;
  readonly liftBan: (accountId: number) => void;
  readonly requestFilteredWords: () => void;
  readonly changeFilteredWord: (word: string, isFiltered: boolean) => void;
}
