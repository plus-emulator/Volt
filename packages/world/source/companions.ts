export interface CompanionReference {
  readonly kind: 'pet' | 'bot';
  readonly id: number;
}

export interface OwnedCompanion extends CompanionReference {
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly level: number;
}

export interface PlantCondition {
  readonly rarity: number;
  readonly secondsToGrow: number;
  readonly secondsToLive: number;
  readonly longestSecondsToLive: number;
  readonly canBreed: boolean;
  readonly canRevive: boolean;
  readonly hasBreedingPermission: boolean;
}

export interface PetCondition {
  readonly id: number;
  readonly level: number;
  readonly highestLevel: number;
  readonly experience: number;
  readonly experienceGoal: number;
  readonly energy: number;
  readonly fullEnergy: number;
  readonly happiness: number;
  readonly fullHappiness: number;
  readonly scratches: number;
  readonly ageInDays: number;
  readonly hasSaddle: boolean;
  readonly canEveryoneRide: boolean;
  readonly plant: PlantCondition | undefined;
}

export interface PetTricks {
  readonly petId: number;
  readonly tricks: readonly number[];
  readonly learnedTricks: ReadonlySet<number>;
}

export interface BotSpeech {
  readonly botId: number;
  readonly lines: readonly string[];
  readonly isAutomatic: boolean;
  readonly isMixed: boolean;
  readonly secondsBetweenLines: number;
}

type CompanionsById = ReadonlyMap<number, OwnedCompanion>;

export class Companions {
  readonly #ownedByKind = new Map<CompanionReference['kind'], CompanionsById>();
  readonly #listeners = new Set<() => void>();
  #watchedPetId = 0;
  #petCondition: PetCondition | undefined;
  #petTricks: PetTricks | undefined;
  #botSpeech: BotSpeech | undefined;

  get petCondition(): PetCondition | undefined {
    return this.#petCondition;
  }

  get petTricks(): PetTricks | undefined {
    return this.#petTricks;
  }

  get botSpeech(): BotSpeech | undefined {
    return this.#botSpeech;
  }

  findOwned(kind: CompanionReference['kind']): CompanionsById | undefined {
    return this.#ownedByKind.get(kind);
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  list(kind: CompanionReference['kind'], companions: Iterable<OwnedCompanion>): void {
    this.#ownedByKind.set(kind, new Map([...companions].map((companion) => [companion.id, companion])));
    this.#announce();
  }

  add(companion: OwnedCompanion): void {
    const owned = this.findOwned(companion.kind);
    if (owned) this.list(companion.kind, [...owned.values(), companion]);
  }

  remove({ id, kind }: CompanionReference): void {
    const owned = this.findOwned(kind);
    if (!owned) return;
    const remaining = [...owned.values()].filter((companion) => companion.id !== id);
    this.list(kind, remaining);
  }

  watchPet(petId: number): void {
    this.#watchedPetId = petId;
  }

  describePet(petCondition: PetCondition): void {
    if (petCondition.id !== this.#watchedPetId) return;
    this.#petCondition = petCondition;
    this.#announce();
  }

  listTricks(petTricks: PetTricks): void {
    this.#petTricks = petTricks;
    this.#announce();
  }

  describeSpeech(botSpeech: BotSpeech): void {
    this.#botSpeech = botSpeech;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
