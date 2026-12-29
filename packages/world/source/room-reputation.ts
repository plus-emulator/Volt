import { Subscribable } from './subscribable.ts';

export class RoomReputation extends Subscribable {
  #rating = 0;
  #canRate = false;
  #isStaffPick = false;

  get rating(): number {
    return this.#rating;
  }

  get canRate(): boolean {
    return this.#canRate;
  }

  get isStaffPick(): boolean {
    return this.#isStaffPick;
  }

  rate(rating: number, canRate: boolean): void {
    this.#rating = rating;
    this.#canRate = canRate;
    this.announce();
  }

  markStaffPick(isStaffPick: boolean): void {
    this.#isStaffPick = isStaffPick;
    this.announce();
  }
}
