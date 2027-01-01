import {
  encodeChangeChestNotices,
  encodeChangeChestSafety,
  encodeChangeChestSettings,
  encodeCloseChest,
  encodeEmptyChest,
  encodeLockChests,
  encodeOpenChest,
  encodeRequestChestTransactions,
  encodeRequestRoomTransactions,
  encodeRequestSandboxFurniture,
  encodeStartDeposit,
  encodeUpgradeChest,
  encodeWithdrawChestCredits,
  encodeWithdrawChestFurniture,
} from '@volt/protocol/panel-packets.ts';
import type { ChestDisplay, ChestNotices, ChestSafety, FurnitureType, TransactionPage, WiredChests } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const TRANSACTIONS_PAUSE_MILLISECONDS = 280;

export class WiredChestCommands {
  static readonly follow = createPanelApplier<WiredChestCommands>({
    chestOffered: (chests, packet) => chests.#send(encodeOpenChest(packet)),
  });
  readonly #chests: WiredChests;
  readonly #send: PacketSender;
  #nextTransactionsRequestAt = Number.NEGATIVE_INFINITY;

  constructor(chests: WiredChests, send: PacketSender) {
    this.#chests = chests;
    this.#send = send;
  }

  readonly close = (): void => {
    const { chest } = this.#chests.content;
    if (!chest) return;
    this.#chests.show({ chest: undefined });
    this.#send(encodeCloseChest(chest));
  };

  readonly startDeposit = (furnitureId: number): void => this.#send(encodeStartDeposit({ furnitureId }));

  readonly empty = (furnitureId: number): void => this.#send(encodeEmptyChest({ furnitureId }));

  readonly withdrawCredits = (furnitureId: number, credits: number): void =>
    this.#send(encodeWithdrawChestCredits({ furnitureId, credits }));

  readonly withdrawFurniture = (furnitureId: number, { kind, ...type }: FurnitureType, amount: number): void =>
    this.#send(encodeWithdrawChestFurniture({ ...type, furnitureId, isWall: kind === 'wall', amount }));

  readonly changeSafety = (furnitureId: number, safety: ChestSafety): void =>
    this.#send(encodeChangeChestSafety({ ...safety, furnitureId }));

  readonly changeSettings = (furnitureId: number, settings: ChestDisplay): void =>
    this.#send(encodeChangeChestSettings({ ...settings, furnitureId }));

  readonly changeNotices = (furnitureId: number, notices: ChestNotices): void =>
    this.#send(encodeChangeChestNotices({ ...notices, furnitureId }));

  readonly upgrade = (furnitureId: number, steps: number): void =>
    this.#send(encodeUpgradeChest({ furnitureId, steps }));

  readonly lockAll = (isLocked: boolean, isForEveryone: boolean): void =>
    this.#send(encodeLockChests({ isLocked, isForEveryone }));

  readonly requestTransactions = (
    chestId: number | undefined,
    page: Pick<TransactionPage, 'pageNumber' | 'pageSize'>,
  ): void => {
    const request =
      chestId === undefined
        ? encodeRequestRoomTransactions(page)
        : encodeRequestChestTransactions({ ...page, furnitureId: chestId });
    const now = performance.now();
    const sendsAt = Math.max(now, this.#nextTransactionsRequestAt);
    this.#nextTransactionsRequestAt = sendsAt + TRANSACTIONS_PAUSE_MILLISECONDS;
    if (sendsAt === now) this.#send(request);
    else setTimeout(() => this.#send(request), sendsAt - now);
  };

  readonly requestSandboxFurniture = ({ kind, ...type }: FurnitureType, amount: number): void =>
    this.#send(encodeRequestSandboxFurniture({ ...type, isWall: kind === 'wall', amount, reason: '' }));
}
