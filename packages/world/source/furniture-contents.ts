import { hasLostFurniture } from './furniture-loss.ts';
import type { PetNameRefusal } from './catalogue.ts';
import type { FurnitureReference } from './furniture.ts';
import type { MoodLightPreset } from './mood-light.ts';
import type { Room } from './room.ts';
import type { WorkbenchContent } from './workbench.ts';
import { Subscribable } from './subscribable.ts';

export interface NoteContent {
  readonly kind: 'note';
  readonly furnitureId: number;
  readonly color: string;
  readonly text: string;
}

export interface TrophyContent {
  readonly kind: 'trophy';
  readonly furnitureId: number;
  readonly typeId: number;
  readonly winnerName: string;
  readonly date: string;
  readonly text: string;
}

export interface MoodLightContent {
  readonly kind: 'moodLight';
  readonly furnitureId: number;
  readonly presetNumber: number;
  readonly presets: readonly MoodLightPreset[];
}

export interface CreditsContent {
  readonly kind: 'credits';
  readonly furnitureId: number;
  readonly credits: number;
}

export interface GiftContent {
  readonly kind: 'gift';
  readonly furnitureId: number;
  readonly message: string;
  readonly senderName: string;
  readonly senderFigure: string;
  readonly isFromStaff: boolean;
  readonly canOpen: boolean;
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

export interface GroupFurniture {
  readonly furnitureId: number;
  readonly groupId: number;
  readonly groupName: string;
  readonly roomId: number;
  readonly isMember: boolean;
  readonly hasForum: boolean;
}

export type LiveTopic =
  | 'areaHider'
  | 'backdrop'
  | 'badgeDisplay'
  | 'engraving'
  | 'figureGate'
  | 'mannequin'
  | 'musicPlayer'
  | 'oneTimeUse'
  | 'photo'
  | 'recolorable'
  | 'recyclerBox'
  | 'seed'
  | 'skullEngraving'
  | 'stackHeight'
  | 'treatment'
  | 'walkHeight'
  | 'wantedEngraving';

export interface LiveContent {
  readonly kind: 'live';
  readonly topic: LiveTopic;
  readonly furnitureId: number;
}

export type FurnitureContent =
  | NoteContent
  | TrophyContent
  | MoodLightContent
  | CreditsContent
  | GiftContent
  | OpenedGiftContent
  | FriendLockContent
  | MysteryBoxContent
  | MysteryPrizeContent
  | PetPackageContent
  | WorkbenchContent
  | LiveContent;

export class FurnitureContents extends Subscribable {
  lastSenderName = '';
  lastSenderFigure = '';
  lastGiftId: number | undefined;
  lastRecyclerBoxTypeId: number | undefined;
  lastUsedFurnitureId = 0;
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

  readonly close = (): void => {
    if (this.#shown) this.show(undefined);
  };

  readonly closeGroup = (): void => {
    if (this.#group) this.describeGroup(undefined);
  };

  #loseFurniture(hasLeftRoom: boolean): void {
    const shown = this.#shown;
    if (hasLeftRoom || shown?.kind !== 'openedGift' || shown.recyclerBoxTypeId) this.close();
    else if (shown.isInRoom) this.show({ ...shown, isInRoom: false });
  }
}
