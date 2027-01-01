import {
  encodeBreedPlants,
  encodeCancelNest,
  encodeCompostPlant,
  encodeConfirmNest,
  encodeGivePetCarriedItem,
  encodeHarvestPlant,
  encodeRequestPetCondition,
  encodeRidePet,
  encodeScratchPet,
  encodeTakeOffSaddle,
  encodeToggleBreedingPermission,
  encodeToggleRidingPolicy,
  encodeTreatPet,
} from '@volt/protocol/panel-packets.ts';
import type { Breeding, PlantPair } from '@volt/world';
import { BREEDING_STATES } from './breeding-states.ts';
import type { PacketSender } from './packet-sender.ts';

export class PetCareCommands {
  readonly #breeding: Breeding;
  readonly #send: PacketSender;

  constructor(breeding: Breeding, send: PacketSender) {
    this.#breeding = breeding;
    this.#send = send;
  }

  readonly mount = (petId: number): void => {
    this.#send(encodeRidePet({ petId, isMounting: true }));
  };

  readonly dismount = (petId: number): void => {
    this.#send(encodeRidePet({ petId, isMounting: false }));
  };

  readonly toggleRidingPolicy = (petId: number): void => {
    this.#send(encodeToggleRidingPolicy({ petId }));
  };

  readonly takeOffSaddle = (petId: number): void => {
    this.#send(encodeTakeOffSaddle({ petId }));
  };

  readonly treat = (petId: number, furnitureId: number): void => {
    this.#send(encodeTreatPet({ furnitureId, petId }));
  };

  readonly giveCarriedItem = (petId: number): void => {
    this.#send(encodeGivePetCarriedItem({ petId }));
  };

  readonly water = (petId: number): void => {
    this.#send(encodeScratchPet({ petId }));
    this.#send(encodeRequestPetCondition({ petId }));
  };

  readonly toggleBreedingPermission = (petId: number): void => {
    this.#send(encodeToggleBreedingPermission({ petId }));
  };

  readonly harvest = (petId: number): void => {
    this.#send(encodeHarvestPlant({ petId }));
  };

  readonly compost = (petId: number): void => {
    this.#send(encodeCompostPlant({ petId }));
  };

  readonly breed = (pair: PlantPair): void => {
    this.#send(encodeBreedPlants({ state: BREEDING_STATES.asked, ...pair }));
    this.#breeding.awaitAnswer(pair);
  };

  readonly stopWaiting = (): void => this.#breeding.show({ awaited: undefined });

  readonly forgetCancellation = (): void => this.#breeding.show({ isCancelled: false });

  readonly forgetBredSeeds = (): void => this.#breeding.show({ bredSeeds: undefined });

  readonly confirmNest = (nestId: number, name: string, pair: PlantPair): void => {
    this.#send(encodeConfirmNest({ nestId, name, ...pair }));
  };

  readonly cancelNest = (nestId: number): void => {
    this.#breeding.show({ nestQuestion: undefined });
    this.#send(encodeCancelNest({ nestId }));
  };

  readonly forgetNestProblem = (): void => this.#breeding.show({ nestProblem: undefined });

  readonly forgetBaby = (): void => this.#breeding.show({ baby: undefined });

  readonly cancelBreeding = (pair: PlantPair): void => {
    if (this.#breeding.close(pair)) this.#send(encodeBreedPlants({ state: BREEDING_STATES.cancelled, ...pair }));
  };

  readonly acceptBreeding = (pair: PlantPair): void => {
    if (this.#breeding.close(pair)) this.#send(encodeBreedPlants({ state: BREEDING_STATES.accepted, ...pair }));
  };
}
