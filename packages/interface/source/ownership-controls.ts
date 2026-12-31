import type { FloorPlanDraft, Ownership, RoomSettingsDraft } from '@volt/world';

interface OwnershipCommands {
  readonly openSettings: (roomId: number) => void;
  readonly requestSettings: (roomId: number) => void;
  readonly saveSettings: (draft: RoomSettingsDraft) => void;
  readonly deleteRoom: (roomId: number) => void;
  readonly switchMute: () => void;
  readonly giveUpRights: () => void;
  readonly requestOccupiedTiles: () => void;
  readonly saveFloorPlan: (draft: FloorPlanDraft) => void;
  readonly importFloorPlan: (planText: string, draft: FloorPlanDraft) => void;
  readonly requestRightsHolders: () => void;
  readonly giveRights: (accountId: number) => void;
  readonly removeRights: (accountId: number) => void;
  readonly removeAllRights: () => void;
  readonly requestBannedPlayers: () => void;
  readonly liftBan: (accountId: number) => void;
  readonly requestFilteredWords: () => void;
  readonly changeFilteredWord: (word: string, isFiltered: boolean) => void;
}

export interface OwnershipControls {
  readonly ownership: Ownership;
  readonly commands: OwnershipCommands;
  readonly floorTilesUrl: string;
  readonly openFloorHelp: (() => void) | undefined;
}
