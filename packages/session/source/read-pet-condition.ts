import type { PetDescribedPacket } from '@volt/protocol';
import type { PetCondition, PlantCondition } from '@volt/world';

const EVERYONE_RIDES = 1;

const readPlantCondition = (packet: PetDescribedPacket): PlantCondition => ({
  rarity: packet.rarity,
  secondsToGrow: packet.growth,
  secondsToLive: packet.wellbeing,
  longestSecondsToLive: packet.fullWellbeing,
  canBreed: packet.canBreed,
  canRevive: packet.canRevive,
  hasBreedingPermission: packet.hasBreedingPermission,
});

export const readPetCondition = (packet: PetDescribedPacket): PetCondition => ({
  id: packet.id,
  level: packet.level,
  highestLevel: packet.highestLevel,
  experience: packet.experience,
  experienceGoal: packet.experienceGoal,
  energy: packet.energy,
  fullEnergy: packet.fullEnergy,
  happiness: packet.happiness,
  fullHappiness: packet.fullHappiness,
  scratches: packet.scratches,
  ageInDays: packet.ageInDays,
  hasSaddle: packet.hasSaddle,
  canEveryoneRide: packet.ridingPolicy === EVERYONE_RIDES,
  skillLevels: packet.skillLevels,
  plant: packet.fullWellbeing > 0 ? readPlantCondition(packet) : undefined,
});
