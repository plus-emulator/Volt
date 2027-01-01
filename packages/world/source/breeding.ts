import type { Avatar } from './avatar.ts';
import { findPlayerAvatar } from './avatar.ts';
import { findPetSpecies, findPlant } from './pet-species.ts';
import type { Player } from './player.ts';
import type { Room } from './room.ts';
import { RoomContent } from './room-content.ts';

export interface BredSeed {
  readonly furnitureId: number;
  readonly typeId: number;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly rarity: number;
  readonly hasMutation: boolean;
}

export interface PlantPair {
  readonly petId: number;
  readonly partnerId: number;
}

export interface NestParent {
  readonly petId: number;
  readonly name: string;
  readonly level: number;
  readonly figure: string;
  readonly ownerName: string;
}

export interface BabyChance {
  readonly percentage: number;
  readonly paletteNumbers: readonly number[];
}

export interface NestQuestion {
  readonly nestId: number;
  readonly firstParent: NestParent;
  readonly secondParent: NestParent;
  readonly chances: readonly BabyChance[];
  readonly babyTypeId: number;
}

export type NestProblem = 'nest' | 'parents' | 'name';

export interface Baby {
  readonly petId: number;
  readonly rarity: number;
}

interface BreedingContent {
  readonly nestQuestion: NestQuestion | undefined;
  readonly nestProblem: NestProblem | undefined;
  readonly baby: Baby | undefined;
  readonly request: PlantPair | undefined;
  readonly awaited: PlantPair | undefined;
  readonly isCancelled: boolean;
  readonly bredSeeds: readonly BredSeed[] | undefined;
}

const isSamePair = (pair: PlantPair, other: PlantPair | undefined): boolean =>
  pair.petId === other?.petId && pair.partnerId === other.partnerId;

export class Breeding extends RoomContent<BreedingContent> {
  readonly #room: Room;
  readonly #player: Player;

  constructor(room: Room, player: Player) {
    super(room);
    this.#room = room;
    this.#player = player;
    room.subscribe((change) => {
      if (change.kind === 'avatar' && !room.avatars.has(change.roomIndex)) this.#closeLostPairs();
    });
  }

  listPartners(plant: Avatar): readonly Avatar[] {
    const { avatars } = this.#room;
    const canJoin = ({ hasBreedingPermission, owner }: Avatar): boolean =>
      owner !== undefined &&
      (owner.id === this.#player.details?.id ||
        (hasBreedingPermission && findPlayerAvatar(avatars, owner.id) !== undefined));
    return [...avatars.values()].filter(
      (avatar) =>
        avatar.canBreed &&
        avatar.roomIndex !== plant.roomIndex &&
        findPetSpecies(avatar) === 'plant' &&
        canJoin(avatar),
    );
  }

  receiveRequest({ partnerId, petId }: PlantPair): void {
    const request = { petId, partnerId };
    if (this.#hasTwoOwners(request)) this.show({ request });
  }

  receiveCancellation(pair: PlantPair): void {
    if (!this.#hasTwoOwners(pair)) return;
    this.close(pair);
    this.show({ isCancelled: true });
  }

  closeRequest(pair: PlantPair): void {
    if (isSamePair(pair, this.content.request)) this.show({ request: undefined });
  }

  answerNest(nestId: number, nestProblem: NestProblem | undefined): void {
    const { nestQuestion } = this.content;
    if (nestQuestion?.nestId !== nestId) return;
    this.show({ nestProblem, nestQuestion: nestProblem === 'name' ? nestQuestion : undefined });
  }

  awaitAnswer(awaited: PlantPair): void {
    if (this.#hasTwoOwners(awaited)) this.show({ awaited });
  }

  close(pair: PlantPair): boolean {
    const isAwaited = isSamePair(pair, this.content.awaited);
    const isRequested = isSamePair(pair, this.content.request);
    if (isAwaited) this.show({ awaited: undefined });
    if (isRequested) this.show({ request: undefined });
    return isAwaited || isRequested;
  }

  #closeLostPairs(): void {
    for (const pair of [this.content.request, this.content.awaited]) {
      if (pair && !this.#hasTwoOwners(pair)) this.close(pair);
    }
  }

  #hasTwoOwners({ partnerId, petId }: PlantPair): boolean {
    const ownId = this.#player.details?.id;
    const plant = findPlant(this.#room.avatars, petId);
    const partner = findPlant(this.#room.avatars, partnerId);
    return ownId !== undefined && plant?.owner?.id === ownId && partner !== undefined && partner.owner?.id !== ownId;
  }
}
