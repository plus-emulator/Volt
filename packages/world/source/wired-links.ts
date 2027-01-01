import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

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

export interface NetworkConnections {
  readonly networkId: string;
  readonly connections: readonly LinkConnection[];
}

type LinkChange = Partial<Omit<WiredLink, 'furnitureId'>>;

export class WiredLinks extends Subscribable {
  readonly #room: Room;
  #open: WiredLink | undefined;
  #listed: NetworkConnections | undefined;

  constructor(room: Room) {
    super();
    this.#room = room;
    room.subscribe(({ kind }) => {
      if ((kind !== 'cleared' && kind !== 'furniture') || !this.#open) return;
      if (!this.#isInRoom(this.#open.furnitureId)) this.close();
    });
  }

  get open(): WiredLink | undefined {
    return this.#open;
  }

  get listed(): NetworkConnections | undefined {
    return this.#listed;
  }

  offer(furnitureId: number): void {
    if (this.#open?.furnitureId === furnitureId || !this.#isInRoom(furnitureId)) return;
    this.#listed = undefined;
    this.#open = { furnitureId, networkId: NO_NETWORK, isHearingOwnRoom: false, networks: [], answer: undefined };
    this.announce();
  }

  change(furnitureId: number, change: LinkChange): void {
    if (this.#open?.furnitureId !== furnitureId) return;
    this.#open = { ...this.#open, ...change };
    this.announce();
  }

  forgetNetwork(removedId: string): void {
    if (!this.#open) return;
    const { furnitureId, networkId, networks } = this.#open;
    this.change(furnitureId, {
      networkId: networkId === removedId ? NO_NETWORK : networkId,
      networks: networks.filter(({ id }) => id !== removedId),
    });
  }

  awaitConnections(): void {
    this.#listed = undefined;
    if (this.#open) this.change(this.#open.furnitureId, { answer: undefined });
  }

  listConnections(networkId: string, connections: readonly LinkConnection[]): void {
    if (!this.#open) return;
    this.#listed = { networkId, connections };
    this.announce();
  }

  readonly close = (): void => {
    this.#open = undefined;
    this.#listed = undefined;
    this.announce();
  };

  #isInRoom(id: number): boolean {
    return this.#room.findFurniture({ kind: 'floor', id }) !== undefined;
  }
}
