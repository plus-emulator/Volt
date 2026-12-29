import type { Room } from './room.ts';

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
  readonly level: number;
  readonly origin: number;
  readonly text: string;
  readonly writtenAt: number;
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

export interface Holding extends KeptValue {
  readonly accountId: number;
  readonly name: string;
}

export interface HoldingsPage extends CountedPage {
  readonly variableId: string;
  readonly holdings: readonly Holding[];
}

export interface PlayerHoldings {
  readonly accountId: number;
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
  readonly load?: WiredLoad | undefined;
  readonly faults?: readonly WiredFault[] | undefined;
  readonly roomLog?: RoomLogPage | undefined;
  readonly roomSettings?: WiredRoomSettings | undefined;
  readonly holders?: VariableHolders | undefined;
  readonly holdings?: HoldingsPage | undefined;
  readonly playerHoldings?: PlayerHoldings | undefined;
  readonly inspected?: InspectedObject | undefined;
  readonly refusal?: WiredMenuRefusal | undefined;
}

export class WiredMenu {
  #content: WiredMenuContent = {};
  readonly #listeners = new Set<() => void>();

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#replace({});
    });
  }

  get content(): WiredMenuContent {
    return this.#content;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  show(change: WiredMenuContent): void {
    this.#replace({ ...this.#content, ...change });
  }

  #replace(content: WiredMenuContent): void {
    this.#content = content;
    for (const listener of this.#listeners) listener();
  }
}
