import type { ChestSettings } from './chest-settings.ts';

interface ChestVisitor {
  readonly isChestOwner: boolean;
  readonly isRoomOwner: boolean;
  readonly canChangeWired: boolean;
}

export interface ChestRights {
  readonly canManage: boolean;
  readonly canWithdraw: boolean;
  readonly canDeposit: boolean;
  readonly canLock: boolean;
}

export const findChestRights = (
  { canEveryoneDonate, isLocked, isWired }: ChestSettings,
  { canChangeWired, isChestOwner, isRoomOwner }: ChestVisitor,
): ChestRights => {
  const canUseWired = isWired && canChangeWired;
  const canWithdraw = isChestOwner || (canUseWired && !isLocked);
  return {
    canManage: isChestOwner,
    canWithdraw,
    canDeposit: canEveryoneDonate || canWithdraw,
    canLock: isChestOwner || (!isLocked && (isRoomOwner || canUseWired)),
  };
};
