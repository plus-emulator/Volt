import type { Badges, NewThingKind, NewThings } from '@volt/world';
import { NEW_THING_CATEGORIES } from './new-thing-categories.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

interface NewThingsWorld {
  readonly badges: Badges;
  readonly newThings: NewThings;
}

const KINDS: readonly NewThingKind[] = ['furniture', 'pet', 'bot', 'badge', 'habbicon'];

const findKind = (category: number): NewThingKind | undefined =>
  KINDS.find((kind) => NEW_THING_CATEGORIES[kind].includes(category));

const NEW_THINGS_PACKET_APPLIERS: PacketAppliers<NewThingsWorld> = {
  newThingsArrived: ({ newThings }, { categories }) => {
    for (const { category, ids } of categories) {
      const kind = findKind(category);
      const isAlreadyMarked = kind === 'badge' && newThings.findIds('badge').size > 0;
      if (kind && !isAlreadyMarked) newThings.add(kind, ids);
    }
  },
  badgesListed: ({ badges, newThings }, packet) => {
    if (!badges.owned) return;
    const knownCodes = new Set(badges.owned.map(({ code }) => code));
    newThings.add(
      'badge',
      packet.badges.map(({ code }) => code).filter((code) => !knownCodes.has(code)),
    );
  },
  inventoryRemoved: ({ newThings }, { furnitureId }) => newThings.remove('furniture', [furnitureId]),
  inventoryBatchRemoved: ({ newThings }, { furnitureIds }) => newThings.remove('furniture', furnitureIds),
  petRemoved: ({ newThings }, { petId }) => newThings.remove('pet', [petId]),
};

export const applyNewThingsPacket = <Kind extends keyof PacketByKind>(
  world: NewThingsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => NEW_THINGS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
