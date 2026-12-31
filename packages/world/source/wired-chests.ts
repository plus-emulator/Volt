import { hasLostFurniture } from './furniture-loss.ts';
import type { Inventory } from './inventory.ts';
import type { Room } from './room.ts';
import { RoomContent } from './room-content.ts';
import type { TransactionPage, TransactionReward, WiredContract, WiredTrade } from './wired-exchange.ts';

export type OpenChest =
  | { readonly kind: 'credits'; readonly furnitureId: number; readonly credits: number }
  | { readonly kind: 'furniture'; readonly furnitureId: number; readonly stored: Inventory };

export type TransactionKind = 'deposit' | 'withdrawal' | 'payment' | 'trade';

export type ChestNews =
  | { readonly kind: 'contractRefused' }
  | { readonly kind: 'settingsSaved'; readonly furnitureId: number; readonly isNoticeForm: boolean }
  | { readonly kind: 'upgraded' | 'transactionFailed' | 'offerRefused' | 'sandboxAnswered'; readonly code: number }
  | { readonly kind: 'tradeCancelled'; readonly reason: number }
  | { readonly kind: 'transactionCompleted'; readonly transaction: TransactionKind }
  | { readonly kind: 'rewarded'; readonly reward: TransactionReward };

interface WiredChestsContent {
  readonly chest: OpenChest | undefined;
  readonly trade: WiredTrade | undefined;
  readonly contract: WiredContract | undefined;
  readonly transactions: TransactionPage;
  readonly news: ChestNews;
}

export class WiredChests extends RoomContent<WiredChestsContent> {
  constructor(room: Room) {
    super(room);
    room.subscribe((change) => {
      if (hasLostFurniture(room, change, this.content.chest?.furnitureId)) this.show({ chest: undefined });
      if (hasLostFurniture(room, change, this.content.contract?.furnitureId)) this.show({ contract: undefined });
    });
  }
}
