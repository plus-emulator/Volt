import { Show } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import { createSearch, type SearchSources } from './create-search.ts';
import { SearchField } from './search-field.tsx';
import { TabRow } from './tab-row.tsx';
import styles from './variable-chooser.module.css';
import { VariableNodes } from './variable-nodes.tsx';

interface VariableSearchProps extends SearchSources {
  readonly title: string;
}

export const VariableSearch = (props: VariableSearchProps) => {
  const text = useWiredTexts();
  const search = createSearch(props);
  let field: HTMLInputElement | undefined;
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
        <VariableNodes nodes={search.nodes()} canChoose={props.canChoose} onChoose={search.choose} />
      </Show>
    </>
  );
};
