import { type Habbicon, type Habbicons, isOwnedHabbicon, listHabbicons } from '@volt/world';
import { groupOwnedHabbicons, type HabbiconSetNamer } from '../group-habbicons.ts';
import type { TextReader } from '../window-texts.tsx';

export interface HabbiconRow {
  readonly key: string;
  readonly title?: string;
  readonly habbicons?: readonly Habbicon[];
}

interface HabbiconSection {
  readonly key: string;
  readonly title: string;
  readonly habbicons: readonly Habbicon[];
}

export const ROW_LENGTH = 5;
const MOST_RECENT = 10;
const TITLE_HEIGHT = 20;
const SECTION_GAP = 4;
export const ROW_HEIGHT = 44;

const splitRows = ({ key, title, habbicons }: HabbiconSection): readonly HabbiconRow[] => [
  { key: `${key}:title`, title },
  ...Array.from({ length: Math.ceil(habbicons.length / ROW_LENGTH) }, (_row, row) => ({
    key: `${key}:${row}`,
    habbicons: habbicons.slice(row * ROW_LENGTH, (row + 1) * ROW_LENGTH),
  })),
];

type ShownHabbicons = Pick<Habbicons, 'recentIds' | 'sets'>;

interface HabbiconWords {
  readonly findTitle: (code: string) => string;
  readonly nameSet: HabbiconSetNamer;
  readonly readText: TextReader;
}

const listSections = (
  { recentIds, sets = [] }: ShownHabbicons,
  { findTitle, nameSet, readText }: HabbiconWords,
  wanted: string,
): readonly HabbiconSection[] => {
  const owned = new Map(
    sets
      .flatMap(listHabbicons)
      .filter(isOwnedHabbicon)
      .map((habbicon) => [habbicon.id, habbicon]),
  );
  const favouritesFirst = [...owned.values()].toSorted(
    (first, second) =>
      Number(second.state === 'favourite') - Number(first.state === 'favourite') ||
      findTitle(String(first.id)).localeCompare(findTitle(String(second.id))) ||
      first.id - second.id,
  );
  if (wanted !== '') {
    const found = favouritesFirst.filter(({ id }) => findTitle(String(id)).toLowerCase().includes(wanted));
    return found.length > 0 ? [{ key: 'search', title: readText('habbicon.search.results'), habbicons: found }] : [];
  }
  const recent = recentIds.slice(0, MOST_RECENT).flatMap((id) => owned.get(id) ?? []);
  const collections = groupOwnedHabbicons(sets, nameSet).map(({ id, title, habbicons }) => ({
    key: `set-${id}`,
    title,
    habbicons,
  }));
  return [
    {
      key: 'favourites',
      title: readText('habbicons.favourites.title'),
      habbicons: favouritesFirst.filter(({ state }) => state === 'favourite'),
    },
    { key: 'recent', title: readText('habbicon.recently.used'), habbicons: recent },
    ...collections,
  ].filter(({ habbicons }) => habbicons.length > 0);
};

export const listHabbiconRows = (
  habbicons: ShownHabbicons,
  words: HabbiconWords,
  wanted: string,
): readonly HabbiconRow[] => listSections(habbicons, words, wanted).flatMap(splitRows);

export const measureRows = (rows: readonly HabbiconRow[]): number =>
  rows.reduce((height, { habbicons }, position) => {
    if (habbicons) return height + ROW_HEIGHT;
    return height + TITLE_HEIGHT + (position > 0 ? SECTION_GAP : 0);
  }, 0);
