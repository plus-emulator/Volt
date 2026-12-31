import type { Announcements, PlantTreatment, Player, Room } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { writePetFigure } from './write-pet-figure.ts';

interface PetsWorld {
  readonly announcements: Announcements;
  readonly player: Player;
  readonly room: Room;
}

const TREATMENTS: Readonly<Record<number, PlantTreatment>> = { 2: 'revived', 3: 'rebred', 4: 'fertilised' };

const findName = (room: Room, kind: 'player' | 'pet', accountId: number): string | undefined =>
  room.avatars.values().find((avatar) => avatar.kind === kind && avatar.accountId === accountId)?.name;

export const applyPetsPacket = createApplier<PetsWorld>({
  horseChanged: ({ room }, { hasSaddle, isRidden, roomIndex, ...horse }) =>
    room.changeAvatar(roomIndex, { figure: writePetFigure(horse), hasSaddle, isRidden }),
  plantChanged: ({ room }, { canBreed, canRevive, hasBreedingPermission, roomIndex }) =>
    room.changeAvatar(roomIndex, { canBreed, canRevive, hasBreedingPermission }),
  plantLeveledUp: ({ room }, { level, petId, roomIndex }) => {
    const pet = room.avatars.get(roomIndex);
    if (pet?.kind === 'pet' && pet.accountId === petId) room.changeAvatar(roomIndex, { petLevel: level });
  },
  petTreated: ({ announcements, room }, packet) => {
    const treatment = TREATMENTS[packet.treatment];
    const petName = findName(room, 'pet', packet.petId);
    const playerName = findName(room, 'player', packet.accountId);
    if (!treatment || petName === undefined || playerName === undefined) return;
    announcements.add({ kind: 'pet', news: { kind: 'treated', treatment, petName, playerName } });
  },
  petGainedExperience: ({ room }, { amount, roomIndex }) => room.perform({ kind: 'experience', roomIndex, amount }),
  petLeveledUp: ({ announcements }, { level, name, ...look }) =>
    announcements.add({
      kind: 'pet',
      news: { kind: 'leveledUp', petName: name, level, figure: writePetFigure(look) },
    }),
  petScratched: ({ announcements, player, room }, { name, roomIndex }) => {
    const isOwn = room.avatars.get(roomIndex)?.owner?.id === player.details?.id;
    if (isOwn) announcements.add({ kind: 'pet', news: { kind: 'scratched', petName: name } });
  },
  nestRefused: ({ announcements }, { reason }) => announcements.add({ kind: 'refused', action: 'nesting', reason }),
});
