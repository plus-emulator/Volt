import { hasLostFurniture } from './furniture-loss.ts';
import type { FurnitureReference } from './furniture.ts';
import type { Inventory, OwnedFurniture } from './inventory.ts';
import type { Room } from './room.ts';
import { RoomContent } from './room-content.ts';

export interface FurnitureType {
  readonly kind: FurnitureReference['kind'];
  readonly typeId: number;
  readonly posterId: string;
}

export interface ExchangePart {
  readonly amount: number;
  readonly furniture: FurnitureType | undefined;
}

export type OpenChest =
  | { readonly kind: 'credits'; readonly furnitureId: number; readonly credits: number }
  | { readonly kind: 'furniture'; readonly furnitureId: number; readonly stored: Inventory };

export type TransactionKind = 'deposit' | 'withdrawal' | 'reward' | 'payment' | 'trade';

export type ChestNews =
  | { readonly kind: 'settingsSaved' }
  | { readonly kind: 'upgraded'; readonly result: number }
  | { readonly kind: 'transactionFailed'; readonly reason: number }
  | { readonly kind: 'transactionCompleted'; readonly transaction: TransactionKind };

interface WiredChestsContent {
  readonly chest: OpenChest | undefined;
  readonly news: ChestNews;
}

const POSTER_TYPE = 1;

export const findFurnitureType = ({ kind, state, typeId }: OwnedFurniture): FurnitureType => ({
  kind,
  typeId,
  posterId: kind === 'wall' && typeId === POSTER_TYPE ? state : '',
});

export class WiredChests extends RoomContent<WiredChestsContent> {
  constructor(room: Room) {
    super(room);
    room.subscribe((change) => {
      if (hasLostFurniture(room, change, this.content.chest?.furnitureId)) this.show({ chest: undefined });
    });
  }
}
