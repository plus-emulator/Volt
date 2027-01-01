import type { RoomListing } from './room-listing.ts';
import type { RoomPolicies } from './room-change.ts';

export type TradePolicy = RoomPolicies['trade'];

export interface RoomBasics {
  readonly name: string;
  readonly description: string;
  readonly category: number;
  readonly capacity: number;
  readonly tradePolicy: TradePolicy;
}

export interface NewRoom extends RoomBasics {
  readonly modelName: string;
}

export interface RoomSettings extends RoomBasics {
  readonly roomId: number;
  readonly isLocked: boolean;
  readonly tags: readonly string[];
  readonly access: RoomListing['access'];
  readonly canPetsEnter: boolean;
  readonly canPetsEat: boolean;
  readonly canWalkThrough: boolean;
  readonly hasSilentPets: boolean;
  readonly hasHiddenWalls: boolean;
  readonly wallThickness: number;
  readonly floorThickness: number;
  readonly floodFilter: 'strict' | 'normal' | 'loose';
  readonly isDoorTileExit: boolean;
  readonly canFallAsleep: boolean;
  readonly secondsToSleep: number;
  readonly hasIdleKick: boolean;
  readonly secondsToIdleKick: number;
  readonly mutePolicy: RoomPolicies['mute'];
  readonly kickPolicy: RoomPolicies['kick'];
  readonly banPolicy: RoomPolicies['ban'];
}

export interface RoomSettingsDraft extends RoomSettings {
  readonly password: string;
}
