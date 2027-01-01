import type { Badges, NewThingKind, NewThings, Progress } from '@volt/world';
import { NEW_THING_CATEGORIES } from './new-thing-categories.ts';
import { createApplier } from './packet-appliers.ts';

interface NewThingsWorld {
  readonly badges: Badges;
  readonly newThings: NewThings;
  readonly progress: Progress;
}

const KINDS: readonly NewThingKind[] = ['furniture', 'rental', 'pet', 'bot', 'badge', 'habbicon'];

const findKind = (category: number): NewThingKind | undefined =>
  KINDS.find((kind) => NEW_THING_CATEGORIES[kind].includes(category));

const forgetFurniture = (newThings: NewThings, ids: readonly number[]): void => {
  newThings.remove('furniture', ids);
  newThings.remove('rental', ids);
};

export const applyNewThingsPacket = createApplier<NewThingsWorld>({
  newThingsArrived: ({ newThings }, { categories }) => {
    for (const { category, ids } of categories) {
      const kind = findKind(category);
      if (kind && kind !== 'badge') newThings.add(kind, ids);
    }
  },
  achievementChanged: ({ newThings, progress }, { achievement }) => {
    if (progress.achievements) newThings.add('achievement', [achievement.id]);
  },
  badgesListed: ({ badges, newThings }, packet) => {
    if (!badges.owned) return;
    const knownCodes = new Set(badges.owned.map(({ code }) => code));
    newThings.add(
      'badge',
      packet.badges.map(({ code }) => code).filter((code) => !knownCodes.has(code)),
    );
  },
  inventoryRemoved: ({ newThings }, { furnitureId }) => forgetFurniture(newThings, [furnitureId]),
  inventoryBatchRemoved: ({ newThings }, { furnitureIds }) => forgetFurniture(newThings, furnitureIds),
  petRemoved: ({ newThings }, { petId }) => newThings.remove('pet', [petId]),
});
