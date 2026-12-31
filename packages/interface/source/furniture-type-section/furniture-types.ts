import type { FurnitureType } from '@volt/world';
import type { ListedFurniture } from '../wired-chest-controls.ts';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import type { useWiredTexts } from '../wired-texts.tsx';

const SHORTEST_SEARCH = 2;

const isSameType = (first: FurnitureType, second: FurnitureType): boolean =>
  first.kind === second.kind && first.typeId === second.typeId && first.posterId === second.posterId;

export const findChosen = (
  list: readonly ListedFurniture[],
  chosen: FurnitureType | undefined,
): ListedFurniture | undefined => chosen && list.find((listed) => isSameType(listed, chosen));

export const searchFurniture = (list: readonly ListedFurniture[], words: string): readonly ListedFurniture[] => {
  const wanted = words.trim().toLowerCase();
  if (wanted.length < SHORTEST_SEARCH) return list;
  const parts = wanted.split(' ');
  return list.filter(({ searched }) => parts.every((part) => searched.includes(part)));
};

export const listFurnitureColumns = (
  text: ReturnType<typeof useWiredTexts>,
): readonly WiredColumn<ListedFurniture>[] => [
  {
    title: text('wiredcontracts.element.itemtype.col.furni_name'),
    share: 0.5,
    alignment: 'start',
    read: ({ title }) => ({ text: title, copiedText: title }),
  },
  {
    title: text('wiredcontracts.element.itemtype.col.furni_code'),
    share: 0.3,
    alignment: 'start',
    read: ({ code }) => ({ text: code, copiedText: code }),
  },
  {
    title: text('wiredcontracts.element.itemtype.col.furni_type'),
    share: 0.2,
    alignment: 'start',
    read: ({ kind }) => ({ text: text(`inventory.filter.placement.${kind}`) }),
  },
];
