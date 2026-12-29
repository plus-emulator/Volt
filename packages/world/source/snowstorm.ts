import type { ArenaPlan } from './snowstorm-arena.ts';
import {
  type ArenaSpeech,
  type LobbyPlayer,
  MatchFeed,
  type MatchResult,
  type OpenArena,
  type SnowstormLobby,
  type TeamMember,
} from './snowstorm-match.ts';
import type { MatchRanking } from './snowstorm-ranking.ts';
import type { Price } from './purse.ts';

export type SnowstormRefusal = 'alreadyPlaying' | 'noMatchesLeft' | 'failed';

export interface MatchOffer extends Price {
  readonly id: number;
  readonly matchCount: number | undefined;
}

interface SnowstormFacts {
  readonly isAvailable: boolean;
  readonly matchesLeft: number;
  readonly blockedUntil: number;
  readonly refusal: SnowstormRefusal | undefined;
  readonly offers: readonly MatchOffer[];
  readonly ranking: MatchRanking | undefined;
}

export const UNLIMITED_MATCHES = -1;
const MOST_SPEECHES = 6;

const UNKNOWN_FACTS: SnowstormFacts = {
  isAvailable: true,
  matchesLeft: UNLIMITED_MATCHES,
  blockedUntil: 0,
  refusal: undefined,
  offers: [],
  ranking: undefined,
};

export class Snowstorm {
  readonly feed = new MatchFeed();
  #facts = UNKNOWN_FACTS;
  #lobby: SnowstormLobby | undefined;
  #arena: OpenArena | undefined;
  #result: MatchResult | undefined;
  #speeches: readonly ArenaSpeech[] = [];
  readonly #listeners = new Set<() => void>();

  get facts(): SnowstormFacts {
    return this.#facts;
  }

  get lobby(): SnowstormLobby | undefined {
    return this.#lobby;
  }

  get arena(): OpenArena | undefined {
    return this.#arena;
  }

  get result(): MatchResult | undefined {
    return this.#result;
  }

  get speeches(): readonly ArenaSpeech[] {
    return this.#speeches;
  }

  get isPlaying(): boolean {
    return this.#arena !== undefined || this.#result !== undefined;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  learn(facts: Partial<SnowstormFacts>): void {
    this.#facts = { ...this.#facts, ...facts };
    this.#announce();
  }

  openLobby(lobby: Omit<SnowstormLobby, 'queuePosition' | 'startsAt'>): void {
    this.#lobby = { ...lobby, queuePosition: undefined, startsAt: undefined };
    this.#result = undefined;
    this.learn({ refusal: undefined });
  }

  changeLobby(change: Partial<SnowstormLobby>): void {
    if (this.#lobby) this.#lobby = { ...this.#lobby, ...change };
    this.#announce();
  }

  addPlayer(player: LobbyPlayer): void {
    this.changeLobby({ players: [...this.#listOthers(player.playerId), player] });
  }

  removePlayer(playerId: number): void {
    this.changeLobby({ players: this.#listOthers(playerId) });
  }

  enterArena(plan: ArenaPlan, players: readonly TeamMember[]): void {
    this.#result = undefined;
    this.#speeches = [];
    this.#arena = { name: this.#lobby?.arenaName ?? '', plan, players, readyPlayerIds: new Set(), isLoading: true };
    this.#announce();
  }

  changeArena(change: Partial<Pick<OpenArena, 'readyPlayerIds' | 'isLoading'>>): void {
    if (this.#arena) this.#arena = { ...this.#arena, ...change };
    this.#announce();
  }

  hear(playerId: number, text: string): void {
    const speaker = this.#arena?.players.find((player) => player.playerId === playerId);
    if (!speaker) return;
    this.#speeches = [...this.#speeches, { speaker, text }].slice(-MOST_SPEECHES);
    this.#announce();
  }

  finishMatch(result: MatchResult): void {
    this.#arena = undefined;
    this.#lobby = undefined;
    this.#result = result;
    this.#announce();
  }

  acceptRematch(playerId: number): void {
    if (!this.#result) return;
    this.#result = { ...this.#result, rematchIds: new Set(this.#result.rematchIds).add(playerId) };
    this.#announce();
  }

  closeRematch(): void {
    if (this.#result) this.#result = { ...this.#result, canRematch: false };
    this.#announce();
  }

  leave(): void {
    this.#arena = undefined;
    this.#lobby = undefined;
    this.#result = undefined;
    this.#announce();
  }

  #listOthers(playerId: number): readonly LobbyPlayer[] {
    return this.#lobby?.players.filter((player) => player.playerId !== playerId) ?? [];
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
