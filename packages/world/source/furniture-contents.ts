import { hasLostFurniture } from './furniture-loss.ts';
import type { PetNameRefusal } from './catalogue.ts';
import type { FurnitureReference } from './furniture.ts';
import type { MoodLightPreset } from './mood-light.ts';
import type { Price } from './purse.ts';
import type { Room } from './room.ts';
import type { WorkbenchContent } from './workbench.ts';
import { Subscribable } from './subscribable.ts';

export interface NoteContent {
  readonly kind: 'note';
  readonly furnitureId: number;
  readonly color: string;
  readonly text: string;
}

export interface PoleNoteContent {
  readonly kind: 'poleNote';
  readonly furnitureId: number;
  readonly location: string;
}

export interface MoodLightContent {
  readonly kind: 'moodLight';
  readonly furnitureId: number;
  readonly presetNumber: number;
  readonly presets: readonly MoodLightPreset[];
}

export interface OpenedGiftContent {
  readonly kind: 'openedGift';
  readonly furnitureId: number;
  readonly senderName: string;
  readonly senderFigure: string;
  readonly product: { readonly kind: FurnitureReference['kind']; readonly typeId: number };
  readonly isInRoom: boolean;
  readonly recyclerBoxTypeId: number | undefined;
}

export interface FriendLockContent {
  readonly kind: 'friendLock';
  readonly furnitureId: number;
}

interface MysteryBoxContent {
  readonly kind: 'mysteryBox';
  readonly furnitureId: number;
}

interface MysteryPrizeContent {
  readonly kind: 'mysteryPrize';
  readonly furnitureId: number;
  readonly product: OpenedGiftContent['product'];
}

export interface PetPackageContent {
  readonly kind: 'petPackage';
  readonly furnitureId: number;
  readonly figure: string | undefined;
  readonly refusal: PetNameRefusal | undefined;
}

export type SpaceRefusal =
  | 'alreadyRented'
  | 'notRented'
  | 'notRentedByPlayer'
  | 'onlyOneSpace'
  | 'credits'
  | 'points'
  | 'notAllowed'
  | 'club'
  | 'disabled'
  | 'rejected';

export interface RentableSpaceContent {
  readonly kind: 'rentableSpace';
  readonly furnitureId: number;
  readonly renterName: string | undefined;
  readonly endsAt: number;
  readonly price: Price;
  readonly refusal: SpaceRefusal | undefined;
  readonly failure: SpaceRefusal | undefined;
}

export interface GroupFurniture {
  readonly furnitureId: number;
  readonly groupId: number;
  readonly groupName: string;
  readonly roomId: number;
  readonly isMember: boolean;
  readonly hasForum: boolean;
}

export type FurnitureContent =
  | NoteContent
  | PoleNoteContent
  | MoodLightContent
  | OpenedGiftContent
  | FriendLockContent
  | MysteryBoxContent
  | MysteryPrizeContent
  | PetPackageContent
  | RentableSpaceContent
  | WorkbenchContent;

export class FurnitureContents extends Subscribable {
  #shown: FurnitureContent | undefined;
  #group: GroupFurniture | undefined;

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (hasLostFurniture(room, change, this.#shown?.furnitureId)) this.#loseFurniture(change.kind === 'cleared');
      if (hasLostFurniture(room, change, this.#group?.furnitureId)) this.closeGroup();
    });
  }

  get shown(): FurnitureContent | undefined {
    return this.#shown;
  }

  get group(): GroupFurniture | undefined {
    return this.#group;
  }

  describeGroup(group: GroupFurniture | undefined): void {
    this.#group = group;
    this.announce();
  }

  show(content: FurnitureContent | undefined): void {
    this.#shown = content;
    this.announce();
  }

  close(): void {
    if (this.#shown) this.show(undefined);
  }

  closeGroup(): void {
    if (this.#group) this.describeGroup(undefined);
  }

  #loseFurniture(hasLeftRoom: boolean): void {
    const shown = this.#shown;
    if (hasLeftRoom || shown?.kind !== 'openedGift' || shown.recyclerBoxTypeId) this.close();
    else if (shown.isInRoom) this.show({ ...shown, isInRoom: false });
  }
}
