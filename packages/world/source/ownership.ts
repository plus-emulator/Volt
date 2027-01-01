import type { Tile } from './floor-plan.ts';
import { forgetOldest } from './forget-oldest.ts';
import type { RoomSettings } from './room-settings.ts';
import { Subscribable } from './subscribable.ts';

const MOST_ROOMS_WITH_SETTINGS = 20;

export interface NamedPlayer {
  readonly id: number;
  readonly name: string;
}

export type SettingsRefusal = 'sleepTime' | 'idleKickTime' | 'rejected';

export type OwnershipChange =
  | { readonly kind: 'described' }
  | { readonly kind: 'saved'; readonly roomId: number }
  | { readonly kind: 'refused'; readonly roomId: number; readonly reason: SettingsRefusal };

export class Ownership extends Subscribable<[OwnershipChange]> {
  readonly #settingsByRoom = new Map<number, RoomSettings>();
  #rightsHolders: readonly NamedPlayer[] = [];
  #bannedPlayers: readonly NamedPlayer[] = [];
  #filteredWords: readonly string[] = [];
  #occupiedTiles: readonly Tile[] | undefined;
  #uncategorizedRoomId: number | undefined;

  get rightsHolders(): readonly NamedPlayer[] {
    return this.#rightsHolders;
  }

  get bannedPlayers(): readonly NamedPlayer[] {
    return this.#bannedPlayers;
  }

  get filteredWords(): readonly string[] {
    return this.#filteredWords;
  }

  get occupiedTiles(): readonly Tile[] | undefined {
    return this.#occupiedTiles;
  }

  get uncategorizedRoomId(): number | undefined {
    return this.#uncategorizedRoomId;
  }

  findSettings(roomId: number): RoomSettings | undefined {
    return this.#settingsByRoom.get(roomId);
  }

  clear(roomId: number): void {
    this.#settingsByRoom.delete(roomId);
    this.#rightsHolders = [];
    this.#bannedPlayers = [];
    this.#filteredWords = [];
    this.#occupiedTiles = undefined;
    this.announce({ kind: 'described' });
  }

  forgetSettings(roomId: number): void {
    if (this.#settingsByRoom.delete(roomId)) this.announce({ kind: 'described' });
  }

  describe(settings: RoomSettings): void {
    this.#settingsByRoom.set(settings.roomId, settings);
    forgetOldest(this.#settingsByRoom, MOST_ROOMS_WITH_SETTINGS);
    this.announce({ kind: 'described' });
  }

  wantCategory(roomId: number | undefined): void {
    this.#uncategorizedRoomId = roomId;
    this.announce({ kind: 'described' });
  }

  confirmSave(roomId: number): void {
    this.announce({ kind: 'saved', roomId });
  }

  refuseSave(roomId: number, reason: SettingsRefusal): void {
    this.announce({ kind: 'refused', roomId, reason });
  }

  listRightsHolders(rightsHolders: readonly NamedPlayer[]): void {
    this.#rightsHolders = rightsHolders;
    this.announce({ kind: 'described' });
  }

  addRightsHolder(player: NamedPlayer): void {
    this.listRightsHolders([...this.#rightsHolders, player]);
  }

  removeRightsHolder(accountId: number): void {
    this.listRightsHolders(this.#rightsHolders.filter(({ id }) => id !== accountId));
  }

  listBannedPlayers(bannedPlayers: readonly NamedPlayer[]): void {
    this.#bannedPlayers = bannedPlayers;
    this.announce({ kind: 'described' });
  }

  liftBan(accountId: number): void {
    this.listBannedPlayers(this.#bannedPlayers.filter(({ id }) => id !== accountId));
  }

  listFilteredWords(filteredWords: readonly string[]): void {
    this.#filteredWords = filteredWords;
    this.announce({ kind: 'described' });
  }

  listOccupiedTiles(occupiedTiles: readonly Tile[]): void {
    this.#occupiedTiles = occupiedTiles;
    this.announce({ kind: 'described' });
  }
}
