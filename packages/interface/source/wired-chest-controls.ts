import type {
  ChestDisplay,
  ChestNotices,
  ChestSafety,
  FurnitureType,
  Player,
  Purse,
  Room,
  TransactionPage,
  TransactionReward,
  Wired,
  WiredChests,
  WiredContract,
} from '@volt/world';
import type { BuildingControls } from './building-controls.ts';
import type { FurnitureFinder } from './contents-controls.ts';
import type { LinkControls } from './link-controls.ts';

export interface ListedFurniture extends FurnitureType {
  readonly id: string;
  readonly title: string;
  readonly code: string;
  readonly searched: string;
}

interface WiredChestCommands {
  readonly close: () => void;
  readonly startDeposit: (furnitureId: number) => void;
  readonly empty: (furnitureId: number) => void;
  readonly withdrawCredits: (furnitureId: number, credits: number) => void;
  readonly withdrawFurniture: (furnitureId: number, type: FurnitureType, amount: number) => void;
  readonly changeSafety: (furnitureId: number, safety: ChestSafety) => void;
  readonly changeSettings: (furnitureId: number, settings: ChestDisplay) => void;
  readonly changeNotices: (furnitureId: number, notices: ChestNotices) => void;
  readonly upgrade: (furnitureId: number, steps: number) => void;
  readonly lockAll: (isLocked: boolean, isForEveryone: boolean) => void;
  readonly requestTransactions: (
    chestId: number | undefined,
    page: Pick<TransactionPage, 'pageNumber' | 'pageSize'>,
  ) => void;
  readonly requestSandboxFurniture: (type: FurnitureType, amount: number) => void;
}

interface WiredTradeCommands {
  readonly offer: (furnitureIds: readonly number[]) => void;
  readonly withdraw: (furnitureId: number) => void;
  readonly accept: () => void;
  readonly confirm: () => void;
  readonly cancel: () => void;
  readonly saveContract: (contract: WiredContract) => void;
  readonly closeContract: () => void;
  readonly showReward: (reward: TransactionReward | undefined) => void;
}

export interface WiredChestControls {
  readonly chests: WiredChests;
  readonly commands: WiredChestCommands;
  readonly trading: WiredTradeCommands;
  readonly wired: Wired;
  readonly room: Room;
  readonly player: Player;
  readonly purse: Purse;
  readonly building: BuildingControls;
  readonly links: LinkControls;
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly locateImage: (path: string) => string;
  readonly openProfile: (accountId: number) => void;
  readonly loadFurnitureList: () => Promise<readonly ListedFurniture[]>;
  readonly loadFurnitureFinder: () => Promise<FurnitureFinder>;
  readonly loadCreditTypeIds: () => Promise<ReadonlySet<number>>;
}
