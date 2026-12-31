import type { WiredVariable } from '@volt/world';
import { createMemo, createSignal, untrack } from 'solid-js';
import { findTab, SEARCH_TAB } from './chooser-tabs.ts';

export interface SearchSources {
  readonly variables: readonly WiredVariable[];
  readonly chosen: WiredVariable | undefined;
  readonly canChoose: (variable: WiredVariable) => boolean;
  readonly onChoose: (variable: WiredVariable | undefined) => void;
  readonly onClose: () => void;
}

export const createSearch = (sources: SearchSources) => {
  const opened = untrack(() => sources.chosen);
  const [words, setWords] = createSignal(opened?.name ?? '');
  const [tab, setTab] = createSignal(findTab(opened));
  const nodes = createMemo(() => tab().list(sources.variables, words()));
  const findNamed = (): WiredVariable | undefined => {
    const wanted = words().toLowerCase();
    return sources.variables.find((variable) => variable.name.toLowerCase() === wanted && sources.canChoose(variable));
  };
  const findFirst = (): WiredVariable | undefined => {
    const variable = tab() === SEARCH_TAB ? nodes()[0]?.variable : undefined;
    return variable && sources.canChoose(variable) ? variable : undefined;
  };
  const choose = (variable: WiredVariable | undefined): void => {
    sources.onChoose(variable);
    sources.onClose();
  };
  return {
    words,
    tab,
    nodes,
    choose,
    showTab: setTab,
    type: (typed: string): void => {
      setWords(typed);
      setTab(SEARCH_TAB);
    },
    clear: (): void => {
      setWords('');
      sources.onChoose(undefined);
    },
    settle: (): void => {
      const named = findNamed();
      if (named || words() === '') sources.onChoose(named);
    },
    chooseFirst: (): void => {
      const wanted = findNamed() ?? findFirst();
      if (wanted || words() === '') choose(wanted);
    },
  };
};
