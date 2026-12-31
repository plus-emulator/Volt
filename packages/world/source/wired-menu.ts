import { RoomContent } from './room-content.ts';

export const FURNITURE_HOLDER = 0;
export const PLAYER_HOLDER = 1;
export const ROOM_HOLDER = -10;

export interface WiredCount {
  readonly amount: number;
  readonly limit: number;
}

export interface WiredLoad {
  readonly cost: WiredCount;
  readonly isHeavy: boolean;
  readonly floorFurniture: WiredCount;
  readonly wallFurniture: WiredCount;
  readonly furnitureVariables: WiredCount;
  readonly playerVariables: WiredCount;
  readonly roomVariables: WiredCount;
}

export interface WiredFault {
  readonly id: number;
  readonly name: string;
  readonly isWarning: boolean;
  readonly count: number;
  readonly happenedAt: number | undefined;
}

interface CountedPage {
  readonly total: number;
  readonly pageNumber: number;
  readonly pageSize: number;
}

export interface RoomLogLine {
  readonly id: number;
  readonly level: number;
  readonly origin: number;
  readonly text: string;
  readonly writtenAtText: string;
}

export interface RoomLogPage extends CountedPage {
  readonly lines: readonly RoomLogLine[];
}

export interface WiredRoomSettings {
  readonly changers: number;
  readonly readers: number;
  readonly timeZone: string;
}

export interface VariableHolders {
  readonly variableId: string;
  readonly values: ReadonlyMap<number, number>;
}

interface KeptValue {
  readonly value: number;
  readonly createdAt: number;
  readonly changedAt: number;
}

export interface HoldingOwner {
  readonly holderType: number;
  readonly accountId: number;
}

export interface Holding extends HoldingOwner, KeptValue {
  readonly name: string;
  readonly createdAtText: string;
  readonly changedAtText: string;
}

export interface HoldingsPage extends CountedPage {
  readonly variableId: string;
  readonly holdings: readonly Holding[];
}

export interface PlayerHoldings extends HoldingOwner {
  readonly name: string;
  readonly figure: string;
  readonly values: ReadonlyMap<string, KeptValue>;
}

export interface WiredSubject {
  readonly holder: number;
  readonly objectId: number;
}

export interface InspectedObject extends WiredSubject {
  readonly values: ReadonlyMap<string, number>;
  readonly boxIds: readonly number[];
}

export type WiredMenuRefusal = 'failed' | 'noHolders' | 'noHoldings' | 'unknownPlayer' | 'ownerOnly';

export type ValueChange = 'set' | 'create' | 'delete';

interface WiredMenuContent {
  readonly load: WiredLoad | undefined;
  readonly faults: readonly WiredFault[] | undefined;
  readonly roomLog: RoomLogPage | undefined;
  readonly roomSettings: WiredRoomSettings | undefined;
  readonly holders: VariableHolders | undefined;
  readonly holdings: HoldingsPage | undefined;
  readonly playerHoldings: PlayerHoldings | undefined;
  readonly inspected: InspectedObject | undefined;
  readonly refusal: WiredMenuRefusal | undefined;
}

export class WiredMenu extends RoomContent<WiredMenuContent> {}
