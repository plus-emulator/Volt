import type { Tile } from './floor-plan.ts';
import type { RoomSettings } from './room-settings.ts';

export interface NamedPlayer {
  readonly id: number;
  readonly name: string;
}

export type SettingsRefusal = 'sleepTime' | 'idleKickTime' | 'rejected';

export type OwnershipChange =
  | { readonly kind: 'described' }
  | { readonly kind: 'saved' }
  | { readonly kind: 'refused'; readonly reason: SettingsRefusal };

export class Ownership {
  #settings: RoomSettings | undefined;
  #rightsHolders: readonly NamedPlayer[] = [];
  #bannedPlayers: readonly NamedPlayer[] = [];
  #filteredWords: readonly string[] = [];
  #occupiedTiles: readonly Tile[] | undefined;
  readonly #listeners = new Set<(change: OwnershipChange) => void>();

  get settings(): RoomSettings | undefined {
    return this.#settings;
  }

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

  subscribe(listener: (change: OwnershipChange) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  clear(): void {
    this.#settings = undefined;
    this.#rightsHolders = [];
    this.#bannedPlayers = [];
    this.#filteredWords = [];
    this.#occupiedTiles = undefined;
    this.#announce({ kind: 'described' });
  }

  describe(settings: RoomSettings): void {
    this.#settings = settings;
    this.#announce({ kind: 'described' });
  }

  confirmSave(): void {
    this.#announce({ kind: 'saved' });
  }

  refuseSave(reason: SettingsRefusal): void {
    this.#announce({ kind: 'refused', reason });
  }

  listRightsHolders(rightsHolders: readonly NamedPlayer[]): void {
    this.#rightsHolders = rightsHolders;
    this.#announce({ kind: 'described' });
  }

  addRightsHolder(player: NamedPlayer): void {
    this.listRightsHolders([...this.#rightsHolders, player]);
  }

  removeRightsHolder(accountId: number): void {
    this.listRightsHolders(this.#rightsHolders.filter(({ id }) => id !== accountId));
  }

  listBannedPlayers(bannedPlayers: readonly NamedPlayer[]): void {
    this.#bannedPlayers = bannedPlayers;
    this.#announce({ kind: 'described' });
  }

  liftBan(accountId: number): void {
    this.listBannedPlayers(this.#bannedPlayers.filter(({ id }) => id !== accountId));
  }

  listFilteredWords(filteredWords: readonly string[]): void {
    this.#filteredWords = filteredWords;
    this.#announce({ kind: 'described' });
  }

  listOccupiedTiles(occupiedTiles: readonly Tile[]): void {
    this.#occupiedTiles = occupiedTiles;
    this.#announce({ kind: 'described' });
  }

  #announce(change: OwnershipChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
