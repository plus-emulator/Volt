import { readRenterId } from './rental.ts';
import type { Room } from './room.ts';

export type SpaceTenant = 'nobody' | 'player' | 'other';

export class OwnSpace {
  #accountId = 0;
  #spaceId: number | undefined;

  constructor(room: Room) {
    room.subscribe((change) => {
      if (change.kind === 'cleared') this.#spaceId = undefined;
      if (change.kind === 'furniture' && change.furniture.kind === 'floor') this.#follow(room, change.furniture.id);
    });
  }

  get isRented(): boolean {
    return this.#spaceId !== undefined;
  }

  recognize(accountId: number): void {
    this.#accountId = accountId;
  }

  findTenant(renterId: number): SpaceTenant {
    if (renterId === 0) return 'nobody';
    return renterId === this.#accountId ? 'player' : 'other';
  }

  #follow(room: Room, id: number): void {
    const furniture = room.floorFurniture.get(id);
    if (furniture && this.findTenant(readRenterId(furniture)) === 'player') this.#spaceId = id;
    else if (id === this.#spaceId) this.#spaceId = undefined;
  }
}
