import { Subscribable } from './subscribable.ts';

export interface SanctionStep {
  readonly name: string;
  readonly hours: number;
  readonly probationDays: number;
}

export interface OwnSanction {
  readonly reason: string;
  readonly probationHours: number | undefined;
  readonly nextStep: SanctionStep;
}

export type HotelBan = { readonly message: string } | { readonly reason: string; readonly endsAt: Date | undefined };

export class OwnSanctions extends Subscribable {
  #sanctions: readonly OwnSanction[] | undefined;
  #ban: HotelBan | undefined;

  get sanctions(): readonly OwnSanction[] | undefined {
    return this.#sanctions;
  }

  get ban(): HotelBan | undefined {
    return this.#ban;
  }

  list(sanctions: readonly OwnSanction[]): void {
    this.#sanctions = sanctions;
    this.announce();
  }

  explainBan(ban: HotelBan): void {
    this.#ban = ban;
    this.announce();
  }
}
