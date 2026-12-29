import { Subscribable } from './subscribable.ts';

export interface OwnedEffect {
  readonly id: number;
  readonly seconds: number;
  readonly isPermanent: boolean;
  readonly unusedCount: number;
  readonly endsAt: number | undefined;
}

export class Effects extends Subscribable {
  #ownedById: ReadonlyMap<number, OwnedEffect> = new Map();

  get ownedById(): ReadonlyMap<number, OwnedEffect> {
    return this.#ownedById;
  }

  list(effects: readonly OwnedEffect[]): void {
    this.#ownedById = new Map(effects.map((effect) => [effect.id, effect]));
    this.announce();
  }

  add({ id, isPermanent, seconds }: Pick<OwnedEffect, 'id' | 'isPermanent' | 'seconds'>): void {
    const { endsAt, unusedCount } = this.#ownedById.get(id) ?? { endsAt: undefined, unusedCount: 0 };
    this.#replace({ id, isPermanent, seconds, endsAt, unusedCount: unusedCount + 1 });
  }

  start(effectId: number, endsAt: number): void {
    const effect = this.#ownedById.get(effectId);
    if (effect) this.#replace({ ...effect, endsAt, unusedCount: effect.unusedCount - 1 });
  }

  expire(effectId: number): void {
    const effect = this.#ownedById.get(effectId);
    if (effect) this.#replace({ ...effect, endsAt: undefined });
  }

  #replace(changed: OwnedEffect): void {
    const effects = new Map(this.#ownedById).set(changed.id, changed).values();
    this.list([...effects].filter(({ endsAt, unusedCount }) => endsAt !== undefined || unusedCount > 0));
  }
}
