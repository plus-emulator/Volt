import type { FurnitureReference } from './furniture.ts';
import type { MoodLightPreset } from './mood-light.ts';
import type { Room } from './room.ts';
import type { WorkbenchContent } from './workbench.ts';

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
  readonly product: { readonly kind: FurnitureReference['kind']; readonly typeId: number };
  readonly isInRoom: boolean;
}

export interface FriendLockContent {
  readonly kind: 'friendLock';
  readonly furnitureId: number;
  readonly isConfirmed: boolean;
}

interface MysteryBoxContent {
  readonly kind: 'mysteryBox';
  readonly furnitureId: number;
}

export interface VideoContent {
  readonly kind: 'video';
  readonly furnitureId: number;
  readonly videoId: string;
  readonly videos: readonly { readonly id: string; readonly title: string; readonly text: string }[];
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
  | 'stackHeight'
  | 'walkHeight';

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
  | VideoContent
  | WorkbenchContent
  | LiveContent;

export class FurnitureContents {
  lastSenderName = '';
  readonly #listeners = new Set<() => void>();
  #shown: FurnitureContent | undefined;

  constructor(room: Room) {
    room.subscribe((change) => {
      const isRemoved =
        change.kind === 'furniture' &&
        change.furniture.id === this.#shown?.furnitureId &&
        !room.findFurniture(change.furniture);
      if (change.kind === 'cleared' || isRemoved) this.close();
    });
  }

  get shown(): FurnitureContent | undefined {
    return this.#shown;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  show(content: FurnitureContent | undefined): void {
    this.#shown = content;
    for (const listener of this.#listeners) listener();
  }

  readonly close = (): void => {
    if (this.#shown) this.show(undefined);
  };
}
