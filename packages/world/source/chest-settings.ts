import type { FloorFurniture } from './furniture.ts';
import type { FurnitureType } from './wired-exchange.ts';

export interface ChestNotices {
  readonly noticeMode: number;
  readonly hasFullNotice: boolean;
  readonly hasDonationNotice: boolean;
  readonly hasWithdrawalNotice: boolean;
  readonly hasEmptyNotice: boolean;
  readonly hasWiredNotice: boolean;
}

export interface ChestSafety {
  readonly isLocked: boolean;
  readonly isLockedOnLeaving: boolean;
  readonly capacity: number;
}

export interface ChestDisplay {
  readonly name: string;
  readonly description: string;
  readonly canEveryoneOpen: boolean;
  readonly canEveryoneDonate: boolean;
  readonly lidMode: number;
  readonly previewMode: number;
  readonly previewAmount: number;
  readonly isWired: boolean;
}

export interface ChestSettings extends ChestDisplay, ChestNotices, ChestSafety {
  readonly level: number;
  readonly amount: number;
}

type ChestFurniture = Pick<FloorFurniture, 'properties' | 'state'>;

const MOST_FLOATING_FURNITURE = 4;

export const LONGEST_CHEST_NAME = 30;
export const LONGEST_CHEST_DESCRIPTION = 200;

export const readChestSettings = (properties: ReadonlyMap<string, string>): ChestSettings => {
  const read = (name: string): string => properties.get(name) ?? '';
  const readNumber = (name: string): number => Number(read(name));
  const isOn = (name: string): boolean => read(name) === '1';
  return {
    name: read('chest_name'),
    description: read('chest_desc'),
    canEveryoneOpen: isOn('everyone_can_open'),
    canEveryoneDonate: isOn('everyone_can_donate'),
    lidMode: readNumber('state_control_mode'),
    previewMode: readNumber('preview_mode'),
    previewAmount: readNumber('preview_amount'),
    isWired: isOn('is_wired_enabled'),
    noticeMode: readNumber('notify_mode'),
    hasFullNotice: isOn('notification_chest_full'),
    hasDonationNotice: isOn('notification_donation'),
    hasWithdrawalNotice: isOn('notification_someone_withdraws'),
    hasEmptyNotice: isOn('notification_chest_empty'),
    hasWiredNotice: isOn('notification_wired_transaction'),
    isLocked: isOn('locked'),
    isLockedOnLeaving: isOn('auto_lock'),
    capacity: readNumber('capacity'),
    level: readNumber('capacity_level'),
    amount: readNumber('contents_count'),
  };
};

export const hasNoWired = ({ properties }: Pick<ChestFurniture, 'properties'>): boolean =>
  properties.get('is_wired_enabled') === '0';

export const listFloatingFurniture = ({ properties, state }: ChestFurniture): readonly FurnitureType[] => {
  const isOpen = Number(state) % 2 === 1;
  const entries = isOpen ? (properties.get('visuals') ?? '').split(';') : [];
  return entries
    .map((entry): FurnitureType => {
      const [isWall, typeId] = entry.split(',');
      return { kind: isWall === 'true' ? 'wall' : 'floor', typeId: Number(typeId), posterId: '' };
    })
    .filter(({ typeId }) => typeId > 0)
    .slice(0, MOST_FLOATING_FURNITURE);
};
