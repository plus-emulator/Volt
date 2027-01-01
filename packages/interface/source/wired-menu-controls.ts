import type { HoldingOwner, ValueChange, WiredMenu, WiredRoomSettings, WiredSubject } from '@volt/world';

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
  readonly commands: WiredMenuCommands;
  readonly openHoldingsHelp: (() => void) | undefined;
}
