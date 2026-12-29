export interface ArenaFurniture {
  readonly id: number;
  readonly className: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly height: number;
  readonly rotation: number;
  readonly altitude: number;
  readonly canStandOn: boolean;
  readonly properties: ReadonlyMap<string, string>;
}

export interface ArenaPlan {
  readonly arenaNumber: number;
  readonly width: number;
  readonly length: number;
  readonly heightmap: string;
  readonly furniture: readonly ArenaFurniture[];
}

export interface ArenaRecord {
  readonly numbers: readonly number[];
  readonly texts: readonly string[];
}

export interface ArenaEvent {
  readonly type: number;
  readonly numbers: readonly number[];
}

export interface TurnReport {
  readonly turn: number;
  readonly checksum: number;
  readonly subturns: readonly { readonly events: readonly ArenaEvent[] }[];
}
