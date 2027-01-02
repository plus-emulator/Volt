import type {
  FloorPlanDraft,
  Ownership,
  RaidProtection,
  RaidSettings,
  RoomSettingsDraft,
  TradePolicy,
} from '@volt/world';

interface OwnershipCommands {
  readonly openSettings: (roomId: number) => void;
  readonly requestCategories: () => void;
  readonly chooseCategory: (roomId: number, categoryId: number, tradePolicy: TradePolicy) => void;
  readonly forgetCategory: () => void;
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
  readonly requestRaidProtection: (roomId: number) => void;
  readonly saveRaidProtection: (roomId: number, settings: RaidSettings, isConfirmed: boolean) => void;
  readonly requestFilteredWords: () => void;
  readonly changeFilteredWord: (word: string, isFiltered: boolean) => void;
}

export interface OwnershipControls {
  readonly ownership: Ownership;
  readonly raidProtection: RaidProtection;
  readonly commands: OwnershipCommands;
  readonly floorTilesUrl: string;
}
