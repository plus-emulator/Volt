import { forgetOldest } from './forget-oldest.ts';
import type { Player } from './player.ts';
import { Subscribable } from './subscribable.ts';

export const BADGE_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'mythical', 'legendary', 'unique'] as const;

export type BadgeRarity = (typeof BADGE_RARITIES)[number];

export interface Badge {
  readonly code: string;
  readonly ownerCount: number;
  readonly rarity: BadgeRarity;
}

export type BadgeSlots = readonly (Badge | undefined)[];

const SLOT_COUNT = 5;
const MOST_WEARERS = 200;
const EMPTY_SLOTS: BadgeSlots = Array.from({ length: SLOT_COUNT }, () => undefined);

export const findBadgeRarity = (number: number): BadgeRarity => BADGE_RARITIES[number] ?? 'common';

export const removeBadge = (slots: BadgeSlots, code: string): BadgeSlots =>
  slots.map((badge) => (badge?.code === code ? undefined : badge));

export const wearBadge = (slots: BadgeSlots, badge: Badge): BadgeSlots => {
  const freeSlot = slots.indexOf(undefined);
  return freeSlot === -1 ? slots : slots.with(freeSlot, badge);
};

const isSameBadge = (badge: Badge | undefined, other: Badge | undefined): boolean =>
  badge === other ||
  (badge !== undefined &&
    other !== undefined &&
    badge.code === other.code &&
    badge.ownerCount === other.ownerCount &&
    badge.rarity === other.rarity);

export class Badges extends Subscribable {
  #owned: readonly Badge[] | undefined;
  #described: Badge | undefined;
  #requirements: ReadonlyMap<string, number> = new Map();
  readonly #slotsByAccount = new Map<number, BadgeSlots>();
  readonly #player: Player;

  constructor(player: Player) {
    super();
    this.#player = player;
  }

  get owned(): readonly Badge[] | undefined {
    return this.#owned;
  }

  get described(): Badge | undefined {
    return this.#described;
  }

  describe(badge: Badge): void {
    this.#described = badge;
    this.announce();
  }

  findRequirement(code: string): number {
    return this.#requirements.get(code) ?? 0;
  }

  findWorn(accountId: number): BadgeSlots {
    return this.#slotsByAccount.get(accountId) ?? EMPTY_SLOTS;
  }

  replaceRequirements(requirements: ReadonlyMap<string, number>): void {
    this.#requirements = requirements;
  }

  replaceOwned(badges: readonly Badge[]): void {
    this.#owned = badges;
    this.announce();
  }

  replaceWorn(accountId: number, badges: ReadonlyMap<number, Badge>): void {
    const shown = this.findWorn(accountId);
    this.#slotsByAccount.delete(accountId);
    this.#slotsByAccount.set(
      accountId,
      shown.map((badge, position) => {
        const worn = badges.get(position + 1);
        return isSameBadge(badge, worn) ? badge : worn;
      }),
    );
    this.#keepOwnSlotsNewest();
    forgetOldest(this.#slotsByAccount, MOST_WEARERS);
    this.announce();
  }

  #keepOwnSlotsNewest(): void {
    const ownId = this.#player.details?.id ?? 0;
    const ownSlots = this.#slotsByAccount.get(ownId);
    if (!ownSlots) return;
    this.#slotsByAccount.delete(ownId);
    this.#slotsByAccount.set(ownId, ownSlots);
  }
}
