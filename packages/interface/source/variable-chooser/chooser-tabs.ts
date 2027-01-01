import type { WiredVariable } from '@volt/world';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { readRecentVariables } from './recent-variables.ts';
import { growShortTree, growTree, type TreeNode } from './name-tree.ts';

export interface ChooserTab {
  readonly name: string;
  readonly title: WiredTextKey;
  readonly list: (variables: readonly WiredVariable[], words: string) => readonly TreeNode<WiredVariable>[];
}

const MADE_BY_PLAYER: readonly number[] = [0, 2];
const INTERNAL: readonly number[] = [1];
const SMART: readonly number[] = [3];

const listTypes =
  (types: readonly number[]): ChooserTab['list'] =>
  (variables) =>
    growTree(variables.filter(({ type }) => types.includes(type)));

const listRecent: ChooserTab['list'] = (variables) =>
  growShortTree(readRecentVariables().flatMap((id) => variables.find((variable) => variable.id === id) ?? []));

const search: ChooserTab['list'] = (variables, words) => {
  const parts = words.toLowerCase().split(' ');
  return words === ''
    ? []
    : growShortTree(variables.filter(({ name }) => parts.every((part) => name.toLowerCase().includes(part))));
};

const PLAYER_TAB: ChooserTab = {
  name: 'usermade',
  title: 'wiredfurni.variable_picker.tab.user_created',
  list: listTypes(MADE_BY_PLAYER),
};
const SMART_TAB: ChooserTab = {
  name: 'smart',
  title: 'wiredfurni.variable_picker.tab.dynamic',
  list: listTypes(SMART),
};
const INTERNAL_TAB: ChooserTab = {
  name: 'internal',
  title: 'wiredfurni.variable_picker.tab.internal',
  list: listTypes(INTERNAL),
};

export const SEARCH_TAB: ChooserTab = {
  name: 'search',
  title: 'wiredfurni.variable_picker.tab.search',
  list: search,
};

export const CHOOSER_TABS: readonly ChooserTab[] = [
  { name: 'all', title: 'wiredfurni.variable_picker.tab.all', list: growTree },
  { name: 'recent', title: 'wiredfurni.variable_picker.tab.recent', list: listRecent },
  PLAYER_TAB,
  SMART_TAB,
  INTERNAL_TAB,
  SEARCH_TAB,
];

export const findTab = (chosen: WiredVariable | undefined): ChooserTab => {
  if (chosen && SMART.includes(chosen.type)) return SMART_TAB;
  return chosen && INTERNAL.includes(chosen.type) ? INTERNAL_TAB : PLAYER_TAB;
};
