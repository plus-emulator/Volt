import type { OwnedFurniture } from './inventory.ts';
import type { Player } from './player.ts';
import { Subscribable } from './subscribable.ts';

export interface TradeSide {
  readonly accountId: number;
  readonly furniture: readonly OwnedFurniture[];
  readonly credits: number;
  readonly hasAccepted: boolean;
}

export type TradeEnding =
  | 'completed'
  | 'cancelled'
  | 'forbiddenInHotel'
  | 'forbiddenInRoom'
  | 'partnerUnavailable'
  | 'partnerTrading'
  | 'alreadyTrading';

export class Trade extends Subscribable {
  readonly #player: Player;
  #sides: readonly TradeSide[] = [];
  #isAwaitingConfirmation = false;
  #ending: TradeEnding | undefined;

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

  get ending(): TradeEnding | undefined {
    return this.#ending;
  }

  changeSides(sides: readonly TradeSide[]): void {
    this.#sides = sides;
    this.#isAwaitingConfirmation = false;
    this.#ending = undefined;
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

  finish(ending: TradeEnding): void {
    this.#sides = [];
    this.#isAwaitingConfirmation = false;
    this.#ending = ending;
    this.announce();
  }

  refuse(ending: TradeEnding): void {
    this.#ending = ending;
    this.announce();
  }
}
