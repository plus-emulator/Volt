import type { Room } from './room.ts';

export const NO_NETWORK = '0';

export interface LinkNetwork {
  readonly id: string;
  readonly name: string;
  readonly connectionCount: number;
  readonly isUsedInRoom: boolean;
}

export interface LinkConnection {
  readonly roomId: number;
  readonly roomName: string;
  readonly furnitureId: number;
  readonly isHearingOwnRoom: boolean;
}

export type LinkOperation = 'choose' | 'create' | 'rename' | 'delete' | 'listConnections';

export interface LinkAnswer {
  readonly operation: LinkOperation;
  readonly problem: number;
}

interface LinkChoice {
  readonly networkId: string;
  readonly isHearingOwnRoom: boolean;
}

export interface WiredLink extends LinkChoice {
  readonly furnitureId: number;
  readonly networks: readonly LinkNetwork[];
  readonly answer: LinkAnswer | undefined;
}

export interface OpenNetwork {
  readonly id: string;
  readonly connections: readonly LinkConnection[] | undefined;
}

type LinkChange = Partial<Omit<WiredLink, 'furnitureId'>>;

export class WiredLinks {
  readonly #listeners = new Set<() => void>();
  #open: WiredLink | undefined;
  #openNetwork: OpenNetwork | undefined;

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'cleared' && this.#open) this.close();
    });
  }

  get open(): WiredLink | undefined {
    return this.#open;
  }

  get openNetwork(): OpenNetwork | undefined {
    return this.#openNetwork;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  offer(furnitureId: number): void {
    if (this.#open?.furnitureId === furnitureId) return;
    this.#openNetwork = undefined;
    this.#open = { furnitureId, networkId: NO_NETWORK, isHearingOwnRoom: false, networks: [], answer: undefined };
    this.#notify();
  }

  change(furnitureId: number, change: LinkChange): void {
    if (this.#open?.furnitureId !== furnitureId) return;
    this.#open = { ...this.#open, ...change };
    this.#notify();
  }

  forgetNetwork(removedId: string): void {
    if (this.#openNetwork?.id === removedId) this.#openNetwork = undefined;
    this.#notify();
  }

  showNetwork(id: string): void {
    this.#openNetwork = { id, connections: undefined };
    this.#notify();
  }

  listConnections(id: string, connections: readonly LinkConnection[]): void {
    if (this.#openNetwork?.id !== id) return;
    this.#openNetwork = { id, connections };
    this.#notify();
  }

  readonly closeNetwork = (): void => {
    this.#openNetwork = undefined;
    this.#notify();
  };

  readonly close = (): void => {
    this.#open = undefined;
    this.closeNetwork();
  };

  #notify(): void {
    for (const listener of this.#listeners) listener();
  }
}
