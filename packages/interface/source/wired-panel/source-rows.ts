import { FURNITURE_HOLDER, PLAYER_HOLDER, type WiredBox } from '@volt/world';
import type { FieldText } from '../wired-fields/field-text.ts';
import type { WiredForm } from './wired-form.ts';

export type SourceKind = 'furnitureSources' | 'playerSources';

export interface HolderRow {
  readonly holderAt?: number;
  readonly holders?: readonly number[];
  readonly slot?: number;
  readonly sameHolderAt?: number;
}

export interface SourceRow extends HolderRow {
  readonly title: FieldText;
  readonly furniture?: number;
  readonly player?: number;
  readonly optionAt?: number;
  readonly isUsed?: (form: WiredForm) => boolean;
}

interface SourcePlace {
  readonly kind: SourceKind;
  readonly slot: number;
}

const FURNITURE_TITLE = 'wiredfurni.params.sources.furni.title';
const PLAYER_TITLE = 'wiredfurni.params.sources.users.title';

export const locateSource = (form: WiredForm, row: SourceRow): SourcePlace | undefined => {
  const holder = row.holderAt === undefined ? undefined : form.readNumber(row.holderAt);
  if (row.furniture !== undefined && (holder === undefined || holder === FURNITURE_HOLDER)) {
    return { kind: 'furnitureSources', slot: row.furniture };
  }
  if (row.player !== undefined && (holder === undefined || holder === PLAYER_HOLDER)) {
    return { kind: 'playerSources', slot: row.player };
  }
  return undefined;
};

const rankRow = ({ furniture, holderAt }: SourceRow): number => {
  if (holderAt !== undefined) return 2;
  return furniture === undefined ? 1 : 0;
};

export const listSourceRows = (box: WiredBox, named: readonly SourceRow[] = []): readonly SourceRow[] => {
  const furnitureSlots = new Set(named.map(({ furniture }) => furniture));
  const playerSlots = new Set(named.map(({ player }) => player));
  const unnamed = [
    ...box.furnitureChoices.map((_choices, slot): SourceRow => ({ title: FURNITURE_TITLE, furniture: slot })),
    ...box.playerChoices.map((_choices, slot): SourceRow => ({ title: PLAYER_TITLE, player: slot })),
  ].filter(({ furniture, player }) =>
    furniture === undefined ? !playerSlots.has(player) : !furnitureSlots.has(furniture),
  );
  const known = named.filter(
    ({ furniture = 0, holderAt, player = 0 }) =>
      holderAt !== undefined || furniture < box.furnitureChoices.length || player < box.playerChoices.length,
  );
  return [...known, ...unnamed].toSorted((first, second) => rankRow(first) - rankRow(second));
};

export const furnitureRow = (furniture: number, title: FieldText, isUsed?: SourceRow['isUsed']): SourceRow => ({
  title,
  furniture,
  ...(isUsed && { isUsed }),
});

export const playerRow = (player: number, title: FieldText, isUsed?: SourceRow['isUsed']): SourceRow => ({
  title,
  player,
  ...(isUsed && { isUsed }),
});
