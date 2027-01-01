import type {
  HoldingOwner,
  Room,
  ValueChange,
  Wired,
  WiredMenu,
  WiredNews,
  WiredRoomSettings,
  WiredSubject,
} from '@volt/world';
import type { BuildingControls } from './building-controls.ts';
import type { PreferenceControls } from './preference-controls.ts';
import type { ProfileControls } from './profile-controls.ts';
import type { RoomPicking } from './room-picking.ts';
import type { RoomSelection } from './room-selection.ts';
import type { RoomView } from './room-view.ts';
import type { WiredChestControls } from './wired-chest-controls.ts';

export interface RoomLogSearch {
  readonly pageNumber: number;
  readonly level: number;
  readonly origin: number;
  readonly query: string;
}

export interface HoldingsSearch {
  readonly variableId: string;
  readonly pageNumber: number;
  readonly order: number;
  readonly holderType: number;
}

export interface VariableWrite {
  readonly variableId: string;
  readonly value: number;
  readonly change: ValueChange;
}

interface WiredMenuCommands {
  readonly measureLoad: () => void;
  readonly clearFaults: () => void;
  readonly searchRoomLog: (search: RoomLogSearch) => void;
  readonly requestRoomSettings: () => void;
  readonly changeRoomSettings: (settings: WiredRoomSettings) => void;
  readonly reloadRoom: (isRollingBack: boolean) => void;
  readonly requestHolders: (variableId: string) => void;
  readonly clearVariable: (variableId: string) => void;
  readonly searchHoldings: (search: HoldingsSearch) => void;
  readonly openPlayerHoldings: (owner: HoldingOwner) => void;
  readonly changeHolding: (owner: HoldingOwner, write: VariableWrite) => void;
  readonly inspect: (subject: WiredSubject) => void;
  readonly changeValue: (subject: WiredSubject, write: VariableWrite) => void;
}

export interface WiredMenuControls {
  readonly menu: WiredMenu;
  readonly wired: Wired;
  readonly room: Room;
  readonly commands: WiredMenuCommands;
  readonly picking: RoomPicking;
  readonly selection: RoomSelection;
  readonly locateImage: (path: string) => string;
  readonly view: RoomView;
  readonly preferences: PreferenceControls;
  readonly chests: WiredChestControls;
  readonly checkVariables: () => void;
  readonly loadFurniturePainter: BuildingControls['loadFurniturePainter'];
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly openProfile: ProfileControls['open'];
  readonly openHoldingsHelp: (() => void) | undefined;
  readonly announce: (news: WiredNews) => void;
}
