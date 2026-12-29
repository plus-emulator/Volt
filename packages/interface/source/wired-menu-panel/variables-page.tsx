import { PLAYER_HOLDER, type WiredVariable } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { listHolders } from '../wired-fields/source-fields.tsx';
import { VariableDetails } from './variable-details.tsx';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

const ROW_HEIGHT = 28;

const isFound = ({ isHidden, name }: WiredVariable, words: string): boolean =>
  !isHidden && name.toLowerCase().includes(words.trim().toLowerCase());

export const VariablesPage = (props: WiredPageProps) => {
  const { refreshVariables, wired } = props.controls;
  const variables = followSource(wired, (source) => source.variables);
  const [holder, setHolder] = createSignal(PLAYER_HOLDER);
  const [words, setWords] = createSignal('');
  const [chosenId, setChosenId] = createSignal<string>();
  const found = createMemo(() =>
    [...variables().values()]
      .filter((variable) => variable.holder === holder() && isFound(variable, words()))
      .toSorted((first, second) => first.type - second.type || first.name.localeCompare(second.name)),
  );
  const chosen = () => variables().get(chosenId() ?? '');
  refreshVariables();
  return (
    <div class={styles['columns']}>
      <div class={styles['page']}>
        <SelectField title="Held by" isTitleHidden options={listHolders()} value={holder()} onChange={setHolder} />
        <TextField type="search" label="Search a variable" text={words()} onInput={setWords} />
        <div class={styles['list']}>
          <Show when={found().length > 0} fallback={<p class={styles['text']}>No variables found.</p>}>
            <VirtualGrid entries={found()} cellHeight={ROW_HEIGHT}>
              {(variable) => (
                <SelectableRow
                  label={variable().name}
                  isSelected={variable().id === chosenId()}
                  onSelect={() => setChosenId(variable().id)}
                >
                  <span class={styles['row']}>{variable().name}</span>
                </SelectableRow>
              )}
            </VirtualGrid>
          </Show>
        </div>
      </div>
      <div class={styles['page']}>
        <Show when={chosen()} fallback={<p class={styles['text']}>Choose a variable to see who holds it.</p>}>
          {(variable) => <VariableDetails {...props} variable={variable()} />}
        </Show>
      </div>
    </div>
  );
};
