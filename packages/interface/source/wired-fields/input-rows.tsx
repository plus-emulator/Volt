import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TreeChooser } from '../variable-chooser/tree-chooser.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './input-rows.module.css';
import { refusedWhen, section } from './section.tsx';

const MOST_INPUTS = 10;
const PART_SEPARATOR = '\t';
const LAST_TO_FIRST_KEYS = ['enter', 'space', 'down', 'up', 'right', 'left'].map((key) => `keyboard.key_${key}`);

const readNames = (form: WiredForm): readonly string[] =>
  form.settings().text.split(PART_SEPARATOR).slice(0, MOST_INPUTS);

const writeNames = (form: WiredForm, names: readonly string[]): void =>
  form.change({ text: names.join(PART_SEPARATOR) });

const readWindowKind = (name: string): string => name.split('.', 1).join('');

const compareInputs = (first: string, second: string): number =>
  readWindowKind(first).localeCompare(readWindowKind(second)) ||
  LAST_TO_FIRST_KEYS.indexOf(second) - LAST_TO_FIRST_KEYS.indexOf(first);

const listInputs = ({ box }: WiredForm) => box.suggestions.inputNames.toSorted(compareInputs).map((name) => ({ name }));

const InputRows: WiredField = (props) => {
  const names = () => readNames(props.form);
  const inputs = createMemo(() => listInputs(props.form));
  return (
    <div class={styles['rows']}>
      <For each={names()} keyed={false}>
        {(name, position) => (
          <div class={styles['row']}>
            <TreeChooser
              title={props.form.text('wired.ui.input.title')}
              emptyText={props.form.text('wired.ui.input.select')}
              items={inputs()}
              chosenName={name()}
              onChoose={(chosen) => writeNames(props.form, names().with(position, chosen))}
            />
            <PushButton
              label={props.form.text('wired.ui.input.remove')}
              isDisabled={names().length === 1}
              onPress={() => writeNames(props.form, names().toSpliced(position, 1))}
            >
              <ArtIcon name="remove-input" title="×" />
            </PushButton>
          </div>
        )}
      </For>
      <Show when={names().length < MOST_INPUTS}>
        <PushButton onPress={() => writeNames(props.form, [...names(), ''])}>
          {props.form.text('wired.ui.input.add')}
        </PushButton>
      </Show>
    </div>
  );
};

const hasFaultyNames = (form: WiredForm): boolean => {
  const names = readNames(form);
  return form.settings().text !== '' && (names.includes('') || new Set(names).size < names.length);
};

export const inputNames: readonly WiredField[] = [
  section('wired.ui.input.title', [InputRows]),
  refusedWhen(hasFaultyNames, 'wired.ui.input.invalid_selection'),
];
