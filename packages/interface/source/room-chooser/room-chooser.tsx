import type { HolderReference } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import styles from './room-chooser.module.css';

export interface ChoosableHolder {
  readonly id: string;
  readonly holder: HolderReference;
  readonly name: string;
  readonly group: string;
}

interface RoomChooserProps {
  readonly kind: 'avatars' | 'furniture';
  readonly title: string;
  readonly groupTitle: string;
  readonly everyGroupTitle: string;
  readonly rules: WindowRules;
  readonly columns: readonly WiredColumn<ChoosableHolder>[];
  readonly groupNames: readonly string[];
  readonly holders: readonly ChoosableHolder[];
  readonly onChoose: (holder: HolderReference) => void;
  readonly onClose: () => void;
}

const COUNT_KEYS = {
  avatars: 'new_user_chooser.amount_indicator',
  furniture: 'new_furni_chooser.amount_indicator',
} as const;
const EVERY_GROUP = '';

const isSameEntry = (first: ChoosableHolder, second: ChoosableHolder | undefined): boolean =>
  first.id === second?.id && first.name === second.name && first.group === second.group;

const isSameList = (first: readonly ChoosableHolder[], second: readonly ChoosableHolder[]): boolean =>
  first.length === second.length && first.every((entry, position) => isSameEntry(entry, second[position]));

const createHolderSearch = (props: RoomChooserProps) => {
  const [words, setWords] = createSignal('');
  const [wantedGroup, setGroup] = createSignal(EVERY_GROUP);
  const holders = createMemo(() => props.holders, { equals: isSameList });
  const sorted = createMemo(() =>
    holders().toSorted((first, second) => first.name.localeCompare(second.name) || first.holder.id - second.holder.id),
  );
  const group = () => (props.groupNames.includes(wantedGroup()) ? wantedGroup() : EVERY_GROUP);
  const found = createMemo(() => {
    const parts = words().toLowerCase().split(' ');
    return sorted().filter(
      (entry) =>
        parts.every((part) => entry.name.toLowerCase().includes(part)) && [EVERY_GROUP, entry.group].includes(group()),
    );
  });
  return { words, setWords, group, setGroup, found };
};

export const RoomChooser = (props: RoomChooserProps) => {
  loadPanelArt('clear-search');
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const { words, setWords, group, setGroup, found } = createHolderSearch(props);
  const groups = createMemo(() => [
    { value: EVERY_GROUP, title: props.everyGroupTitle },
    ...props.groupNames.map((name) => ({ value: name, title: name })),
  ]);
  const choose = (id: string | number): void => {
    const chosen = found().find((entry) => entry.id === id);
    if (chosen) props.onChoose(chosen.holder);
  };
  return (
    <Panel title={props.title} rules={props.rules} onClose={props.onClose}>
      <div class={[styles['chooser'], etchedField]} data-kind={props.kind}>
        <TextField type="search" label={readText('new_chooser.search')} text={words()} onInput={setWords} />
        <SelectField
          look="boxed"
          title={props.groupTitle}
          isTitleHidden
          isDisabled={props.groupNames.length < 2}
          options={groups()}
          value={group()}
          onChange={setGroup}
        />
        <div class={styles['rows']}>
          <WiredTable label={props.title} columns={props.columns} rows={found()} onSelect={choose} />
        </div>
        <output>{readText(COUNT_KEYS[props.kind], { amount: found().length })}</output>
      </div>
    </Panel>
  );
};
