import type { Room, ValueChange, Wired, WiredMenu, WiredRoomSettings, WiredSubject } from '@volt/world';
import type { BuildingControls } from './building-controls.ts';
import type { PreferenceControls } from './preference-controls.ts';
import type { RoomPicking } from './room-picking.ts';
import type { WiredChestControls } from './wired-chest-controls.ts';

export interface RoomLogSearch {
  readonly pageNumber: number;
  readonly level: number;
  readonly origin: number;
  readonly words: string;
}

interface HoldingsSearch {
  readonly variableId: string;
  readonly pageNumber: number;
  readonly order: number;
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
  readonly openPlayerHoldings: (accountId: number) => void;
  readonly changeHolding: (accountId: number, write: VariableWrite) => void;
  readonly inspect: (subject: WiredSubject) => void;
  readonly changeValue: (subject: WiredSubject, write: VariableWrite) => void;
}

export interface WiredMenuControls {
  readonly menu: WiredMenu;
  readonly wired: Wired;
  readonly room: Room;
  readonly commands: WiredMenuCommands;
  readonly picking: RoomPicking;
  readonly preferences: PreferenceControls;
  readonly chests: WiredChestControls;
  readonly refreshVariables: () => void;
  readonly loadDescriber: BuildingControls['loadDescriber'];
}
