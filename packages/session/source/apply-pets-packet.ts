import type { Announcements, NestRefusal, PlantTreatment, Room } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { writePetFigure } from './write-pet-figure.ts';

interface PetsWorld {
  readonly announcements: Announcements;
  readonly room: Room;
}

const TREATMENTS: Readonly<Record<number, PlantTreatment>> = { 2: 'revived', 3: 'rebred', 4: 'fertilised' };
const NEST_REFUSALS: Readonly<Record<number, NestRefusal>> = { 0: 'missing', 1: 'unsuitable', 5: 'unreachable' };

const findName = (room: Room, kind: 'player' | 'pet', accountId: number): string | undefined =>
  room.avatars.values().find((avatar) => avatar.kind === kind && avatar.accountId === accountId)?.name;

const PETS_PACKET_APPLIERS: PacketAppliers<PetsWorld> = {
  horseChanged: ({ room }, { isRidden, roomIndex, ...horse }) =>
    room.changeAvatar(roomIndex, { figure: writePetFigure(horse), isRidden }),
  plantChanged: ({ room }, { canBreed, roomIndex }) => room.changeAvatar(roomIndex, { canBreed }),
  petTreated: ({ announcements, room }, packet) => {
    const treatment = TREATMENTS[packet.treatment];
    const petName = findName(room, 'pet', packet.petId);
    const playerName = findName(room, 'player', packet.accountId);
    if (!treatment || petName === undefined || playerName === undefined) return;
    announcements.add({ kind: 'pet', news: { kind: 'treated', treatment, petName, playerName } });
  },
  petsBred: ({ announcements }, { seed }) =>
    announcements.add({ kind: 'pet', news: { kind: 'bred', rarity: seed.rarity } }),
  nestRefused: ({ announcements }, { reason }) => {
    const refusal = NEST_REFUSALS[reason];
    if (refusal) announcements.add({ kind: 'pet', news: { kind: 'nestRefused', refusal } });
  },
};

export const applyPetsPacket = <Kind extends keyof PacketByKind>(
  world: PetsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PETS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
