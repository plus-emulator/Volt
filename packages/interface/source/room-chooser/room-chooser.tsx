import { type HolderReference, nameHolder } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-chooser.module.css';

export interface ChoosableHolder {
  readonly holder: HolderReference;
  readonly name: string;
  readonly group: string;
}

interface RoomChooserProps {
  readonly title: string;
  readonly groupTitle: string;
  readonly everyGroupTitle: string;
  readonly countKey: 'new_furni_chooser.amount_indicator' | 'new_user_chooser.amount_indicator';
  readonly rules: WindowRules;
  readonly holders: readonly ChoosableHolder[];
  readonly onChoose: (holder: HolderReference) => void;
  readonly onClose: () => void;
}

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 28;
const EVERY_GROUP = '';

const isSameEntry = (first: ChoosableHolder, second: ChoosableHolder | undefined): boolean =>
  first.holder.kind === second?.holder.kind &&
  first.holder.id === second.holder.id &&
  first.name === second.name &&
  first.group === second.group;

const isSameList = (first: readonly ChoosableHolder[], second: readonly ChoosableHolder[]): boolean =>
  first.length === second.length && first.every((entry, position) => isSameEntry(entry, second[position]));

const createHolderSearch = (listHolders: () => readonly ChoosableHolder[], nameEveryGroup: () => string) => {
  const [words, setWords] = createSignal('');
  const [group, setGroup] = createSignal(EVERY_GROUP);
  const holders = createMemo(listHolders, { equals: isSameList });
  const sorted = createMemo(() =>
    holders().toSorted((first, second) => first.name.localeCompare(second.name) || first.holder.id - second.holder.id),
  );
  const groups = createMemo(() => [
    { value: EVERY_GROUP, title: nameEveryGroup() },
    ...[...new Set(holders().map((entry) => entry.group))].toSorted().map((name) => ({ value: name, title: name })),
  ]);
  const found = createMemo(() => {
    const wanted = words().trim().toLowerCase();
    return sorted().filter(
      (entry) => entry.name.toLowerCase().includes(wanted) && [EVERY_GROUP, entry.group].includes(group()),
    );
  });
  return { words, setWords, group, setGroup, groups, found };
};

export const RoomChooser = (props: RoomChooserProps) => {
  const readText = useWindowTexts();
  const { words, setWords, group, setGroup, groups, found } = createHolderSearch(
    () => props.holders,
    () => props.everyGroupTitle,
  );
  const [chosenName, setChosenName] = createSignal('');
  const choose = (holder: HolderReference): void => {
    setChosenName(nameHolder(holder));
    props.onChoose(holder);
  };
  return (
    <Panel title={props.title} rules={props.rules} onClose={props.onClose}>
      <div class={styles['chooser']}>
        <TextField type="search" label={readText('new_chooser.search')} text={words()} onInput={setWords} />
        <SelectField
          look="boxed"
          title={props.groupTitle}
          isTitleHidden
          options={groups()}
          value={group()}
          onChange={setGroup}
        />
        <div class={styles['rows']}>
          <Show when={found().length > 0}>
            <VirtualGrid entries={found()} cellHeight={ROW_HEIGHT}>
              {(entry) => (
                <SelectableRow
                  label={`${entry().name}, ${entry().group}`}
                  isSelected={nameHolder(entry().holder) === chosenName()}
                  onSelect={() => choose(entry().holder)}
                >
                  <span class={styles['row']}>
                    <span class={styles['name']}>{entry().name}</span>
                    <span class={styles['group']}>{entry().group}</span>
                  </span>
                </SelectableRow>
              )}
            </VirtualGrid>
          </Show>
        </div>
        <output>{readText(props.countKey, { amount: found().length })}</output>
      </div>
    </Panel>
  );
};
