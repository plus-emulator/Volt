import { NO_VARIABLE } from '@volt/world';
import { For, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import type { FieldText } from './field-text.ts';
import noteStyles from './note.module.css';
import rowStyles from './row-fields.module.css';
import { Fields, Section } from './section.tsx';

export interface ConditionRow {
  readonly at: number;
  readonly slots: readonly number[];
  readonly fields: readonly WiredField[];
}

const NEW_CONDITION = [1, 0, 1, 1, 0, 0, -10];

const restart = (form: WiredForm, { at, slots }: ConditionRow, isUsed: boolean): void => {
  const { numbers, variableIds } = form.settings();
  form.change({
    numbers: numbers.toSpliced(at, NEW_CONDITION.length, isUsed ? 1 : 0, ...NEW_CONDITION.slice(1)),
    variableIds: variableIds.map((id, slot) => (slots.includes(slot) ? NO_VARIABLE : id)),
  });
};

export const conditionRows =
  (title: FieldText, unconditional: FieldText, rows: readonly ConditionRow[]): WiredField =>
  (props) => {
    const isUsed = ({ at }: ConditionRow): boolean => props.form.readNumber(at) === 1;
    const count = (): number => rows.filter(isUsed).length;
    return (
      <Section
        title={props.form.text(title)}
        aside={
          <span>
            {props.form.text('wiredfurni.context_menu.conditions.count', { count: count(), max: rows.length })}
          </span>
        }
      >
        <p class={noteStyles['note']}>
          {props.form.text(count() === 0 ? unconditional : 'wiredfurni.context_menu.conditions.all')}
        </p>
        <For each={rows}>
          {(row) => (
            <Show when={isUsed(row)}>
              <div class={rowStyles['entry']}>
                <Fields form={props.form} fields={row.fields} />
                <PushButton onPress={() => restart(props.form, row, false)}>
                  {props.form.text('wiredfurni.context_menu.conditions.remove')}
                </PushButton>
              </div>
            </Show>
          )}
        </For>
        <Show when={rows.find((row) => !isUsed(row))}>
          {(row) => (
            <PushButton onPress={() => restart(props.form, row(), true)}>
              {props.form.text('wiredfurni.context_menu.conditions.add')}
            </PushButton>
          )}
        </Show>
      </Section>
    );
  };
