import type { BotSpeech, CompanionReference, Companions, OwnedCompanion } from '@volt/world';

export interface PetNames {
  readonly nameType: (typeId: number) => string;
  readonly nameBreed: (typeId: number, breedNumber: number) => string;
  readonly nameFigure: (figure: string) => string;
  readonly nameTrick: (trick: number) => string;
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
  readonly companions: Companions;
  readonly commands: CompanionCommands;
  readonly carry: (companion: OwnedCompanion) => void;
  readonly loadPetNames: () => Promise<PetNames>;
}
