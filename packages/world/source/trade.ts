import type { OwnedFurniture } from './inventory.ts';
import type { Player } from './player.ts';
import { Subscribable } from './subscribable.ts';

export interface TradeSide {
  readonly accountId: number;
  readonly furniture: readonly OwnedFurniture[];
  readonly credits: number;
  readonly hasAccepted: boolean;
}

export class Trade extends Subscribable {
  readonly #player: Player;
  #sides: readonly TradeSide[] = [];
  #isAwaitingConfirmation = false;

  constructor(player: Player) {
    super();
    this.#player = player;
  }

  get ownSide(): TradeSide | undefined {
    return this.#sides.find(({ accountId }) => accountId === this.#player.details?.id);
  }

  get partnerSide(): TradeSide | undefined {
    return this.#sides.find(({ accountId }) => accountId !== this.#player.details?.id);
  }

  get isAwaitingConfirmation(): boolean {
    return this.#isAwaitingConfirmation;
  }

  changeSides(sides: readonly TradeSide[]): void {
    this.#sides = sides;
    this.#isAwaitingConfirmation = false;
    this.announce();
  }

  markAcceptance(accepterId: number, hasAccepted: boolean): void {
    this.#sides = this.#sides.map((side) => (side.accountId === accepterId ? { ...side, hasAccepted } : side));
    this.announce();
  }

  awaitConfirmation(): void {
    this.#sides = this.#sides.map((side) => ({ ...side, hasAccepted: false }));
    this.#isAwaitingConfirmation = true;
    this.announce();
  }

  finish(): void {
    this.#sides = [];
    this.#isAwaitingConfirmation = false;
    this.announce();
  }
}
