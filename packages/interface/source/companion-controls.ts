import type {
  Avatar,
  BotSpeech,
  Breeding,
  CompanionReference,
  Companions,
  OwnedCompanion,
  PlantPair,
} from '@volt/world';

export interface PetNames {
  readonly nameType: (typeId: number) => string;
  readonly searchType: (typeId: number) => string;
  readonly nameBreed: (typeId: number, breedNumber: number) => string;
  readonly nameFigure: (figure: string) => string;
  readonly nameTrick: (trick: number) => string;
  readonly findCommand: (trick: number) => string;
}

export type PetGroomer = (figure: string, productTypeId: number) => string;

interface PetCare {
  readonly mount: (petId: number) => void;
  readonly dismount: (petId: number) => void;
  readonly toggleRidingPolicy: (petId: number) => void;
  readonly takeOffSaddle: (petId: number) => void;
  readonly treat: (petId: number, furnitureId: number) => void;
  readonly giveCarriedItem: (petId: number) => void;
  readonly water: (petId: number) => void;
  readonly toggleBreedingPermission: (petId: number) => void;
  readonly harvest: (petId: number) => void;
  readonly compost: (petId: number) => void;
  readonly breed: (pair: PlantPair) => void;
  readonly stopWaiting: () => void;
  readonly forgetCancellation: () => void;
  readonly forgetBredSeeds: () => void;
  readonly confirmNest: (nestId: number, name: string, pair: PlantPair) => void;
  readonly cancelNest: (nestId: number) => void;
  readonly forgetNestProblem: () => void;
  readonly forgetBaby: () => void;
  readonly cancelBreeding: (pair: PlantPair) => void;
  readonly acceptBreeding: (pair: PlantPair) => void;
}

interface CompanionCommands {
  readonly requestOwned: (kind: CompanionReference['kind']) => void;
  readonly pickUp: (companion: CompanionReference) => void;
  readonly requestCondition: (petId: number) => void;
  readonly requestTricks: (petId: number) => void;
  readonly scratch: (petId: number) => void;
  readonly requestSpeech: (botId: number) => void;
  readonly changeSpeech: (speech: BotSpeech) => void;
  readonly dressLikePlayer: (botId: number) => void;
  readonly toggleWalking: (botId: number) => void;
  readonly toggleDance: (botId: number) => void;
  readonly rename: (botId: number, name: string) => void;
}

export interface CompanionControls {
  readonly breeding: Breeding;
  readonly companions: Companions;
  readonly commands: CompanionCommands;
  readonly care: PetCare;
  readonly carry: (companion: OwnedCompanion) => void;
  readonly move: (companion: Avatar) => void;
  readonly turn: (companion: Avatar) => void;
  readonly botHelpUrl: string | undefined;
  readonly loadPetNames: () => Promise<PetNames>;
  readonly loadPetGroomer: () => Promise<PetGroomer>;
}
