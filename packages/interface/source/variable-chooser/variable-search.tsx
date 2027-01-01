import type { WiredVariable } from '@volt/world';
import { Show } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import { createSearch, type SearchSources } from './create-search.ts';
import { SearchField } from './search-field.tsx';
import { TabRow } from './tab-row.tsx';
import styles from './variable-chooser.module.css';
import { TreeNodes } from './tree-nodes.tsx';
import { canReach, type TreeNode } from './name-tree.ts';

interface VariableSearchProps extends SearchSources {
  readonly title: string;
}

export const VariableSearch = (props: VariableSearchProps) => {
  const text = useWiredTexts();
  const search = createSearch(props);
  let field: HTMLInputElement | undefined;
  const hint = (node: TreeNode<WiredVariable>): string => {
    if (!canReach(node, props.canChoose)) return text('wiredfurni.variable_picker.tooltip_disabled');
    return node.item && props.canChoose(node.item) ? '' : text('wiredfurni.variable_picker.tooltip_not_selectable');
  };
  return (
    <>
      <TabRow
        shown={search.tab()}
        onShow={(tab) => {
          search.showTab(tab);
          field?.focus();
        }}
      />
      <SearchField
        title={props.title}
        words={search.words()}
        onField={(element) => {
          field = element;
        }}
        onInput={search.type}
        onEnter={search.chooseFirst}
        onLeave={search.settle}
        onClear={() => {
          search.clear();
          field?.focus();
        }}
      />
      <Show
        when={search.nodes().length > 0}
        fallback={<p class={styles['emptiness']}>{text('wiredfurni.variable_picker.empty')}</p>}
      >
        <TreeNodes nodes={search.nodes()} hint={hint} canChoose={props.canChoose} onChoose={search.choose} />
      </Show>
    </>
  );
};
