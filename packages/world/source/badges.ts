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
const EMPTY_SLOTS: BadgeSlots = Array.from({ length: SLOT_COUNT }, () => undefined);

export const moveBadge = (slots: BadgeSlots, from: number, to: number): BadgeSlots =>
  slots.with(from, slots[to]).with(to, slots[from]);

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
  #requirements: ReadonlyMap<string, number> = new Map();
  readonly #slotsByAccount = new Map<number, BadgeSlots>();

  get owned(): readonly Badge[] | undefined {
    return this.#owned;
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
    this.#slotsByAccount.set(
      accountId,
      shown.map((badge, position) => {
        const worn = badges.get(position + 1);
        return isSameBadge(badge, worn) ? badge : worn;
      }),
    );
    this.announce();
  }
}
