import { NO_VARIABLE } from '@volt/world';
import { createMemo, createSignal, For, untrack } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import textStyles from '../text-field/text-field.module.css';
import { note } from '../wired-fields/note.tsx';
import { section } from '../wired-fields/section.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { NUMBERS, PARTS, SLOTS } from './leaderboard-record.ts';
import styles from './leaderboard.module.css';

type ShownNames = ReadonlyMap<string, string>;

const MOST_NAMES = 10;
const LONGEST_NAME = 22;
const WORD_ENDS = /[_\-\s]+/;
const POSITIONS = Array.from({ length: MOST_NAMES }, (_unused, position) => position);

export const suggestName = (name: string): string =>
  name
    .split(WORD_ENDS)
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(' ')
    .trim() || 'Variable';

export const readNames = (form: WiredForm): ShownNames =>
  new Map(
    POSITIONS.slice(0, form.readNumber(NUMBERS.nameCount)).map((position) => [
      form.readVariable(SLOTS.namedVariables + position),
      form.readPart(PARTS.variableNames + position),
    ]),
  );

const writeNames = (form: WiredForm, names: ShownNames): void => {
  const written = [...names];
  form.writeNumber(NUMBERS.nameCount, written.length);
  for (const position of POSITIONS) {
    const [id, name] = written[position] ?? [NO_VARIABLE, ''];
    form.writeVariable(SLOTS.namedVariables + position, id);
    form.writePart(PARTS.variableNames + position, name);
  }
};

const isSame = (left: ShownNames, right: ShownNames): boolean =>
  left.size === right.size && [...left].every(([id, name]) => right.get(id) === name);

const createShownNames = (form: WiredForm) => {
  const variables = form.box.suggestions.leaderboard?.variables ?? [];
  const suggested: ShownNames = new Map(variables.map(({ id, name }) => [id, suggestName(name)]));
  const [draft, setDraft] = createSignal<ShownNames>(new Map());
  const listChanged = (names: ShownNames): ShownNames =>
    new Map([...names].filter(([id, name]) => name !== '' && name !== suggested.get(id)));
  const names = createMemo(() => {
    const saved = readNames(form);
    return isSame(listChanged(draft()), saved) ? draft() : saved;
  });
  const change = (changed: ShownNames): void => {
    setDraft(changed);
    writeNames(form, listChanged(changed));
  };
  return {
    variables,
    read: (id: string): string => names().get(id) ?? suggested.get(id) ?? '',
    rename: (id: string, name: string): void => {
      const known = [...names()].filter(([key]) => suggested.has(key));
      change(new Map([...known, [id, name]]));
    },
    suggest: (): void => change(new Map()),
  };
};

const nameRows: WiredField = (props) => {
  const names = createShownNames(untrack(() => props.form));
  return (
    <>
      <PushButton onPress={names.suggest}>
        {props.form.text('wiredfurni.params.variable_leaderboard.suggest')}
      </PushButton>
      <div class={styles['names']}>
        <For each={names.variables}>
          {({ id, name }) => (
            <label class={styles['line']}>
              <span class={styles['variable']}>{`${name} =`}</span>
              <input
                class={textStyles['field']}
                type="text"
                autocomplete="off"
                maxlength={LONGEST_NAME}
                value={names.read(id)}
                onInput={(event) => names.rename(id, event.currentTarget.value)}
              />
            </label>
          )}
        </For>
      </div>
    </>
  );
};

export const leaderboardNames = section(
  'wiredfurni.params.variable_leaderboard.section.multi_variable',
  [note('wiredfurni.params.variable_leaderboard.multi_variable_info'), nameRows],
  'folded',
);
