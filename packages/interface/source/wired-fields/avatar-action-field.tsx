import { Show } from 'solid-js';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import type { FieldText } from './field-text.ts';
import { type FieldOption, OptionRow } from './option-rows.tsx';
import { nameOptions, titled } from './plain-fields.tsx';
import { Section, section } from './section.tsx';
import { textSelect } from './text-fields.tsx';

const SIGN_ACTION = 10;
const DANCE_ACTION = 11;
const ACTIONS = titled([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 67], (action) => `wiredfurni.params.action.${action}`);
const SIGNS = titled(
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  (sign) => `wiredfurni.params.action.sign.${sign}`,
);
const DANCES = titled([1, 2, 3, 4], (dance) => `wiredfurni.params.action.dance.${dance}`);

interface AnswerFilter {
  readonly action: number;
  readonly title: FieldText;
  readonly filter: FieldText;
  readonly answers: readonly FieldOption<string>[];
}

const FILTERS: readonly AnswerFilter[] = [
  {
    action: SIGN_ACTION,
    title: 'wiredfurni.params.sign_selection',
    filter: 'wiredfurni.params.sign_filter',
    answers: SIGNS.map(({ title, value }) => ({ title, value: `${value}` })),
  },
  {
    action: DANCE_ACTION,
    title: 'wiredfurni.params.dance_selection',
    filter: 'wiredfurni.params.dance_filter',
    answers: DANCES.map(({ title, value }) => ({ title, value: `dance ${value}` })),
  },
];

const answerFilter = ({ action, answers, filter, title }: AnswerFilter): WiredField => {
  const option = { title: filter, below: [textSelect(title, answers)] };
  return (props) => (
    <Show when={props.form.readNumber(0) === action}>
      <Section title={props.form.text(title)}>
        <div>
          <OptionRow
            form={props.form}
            type="checkbox"
            option={option}
            isChosen={props.form.readPart(0) !== ''}
            onChange={(isChosen) => props.form.writePart(0, isChosen ? (answers[0]?.value ?? '') : '')}
          />
        </div>
      </Section>
    </Show>
  );
};

const chooseAction = section('wiredfurni.params.action_selection', [
  (props) => (
    <WiredSelect
      title={props.form.text('wiredfurni.params.action_selection')}
      options={nameOptions(props.form, ACTIONS)}
      value={props.form.readNumber(0)}
      onChange={(action) => props.form.change({ numbers: props.form.settings().numbers.with(0, action), text: '' })}
    />
  ),
]);

export const avatarAction: readonly WiredField[] = [chooseAction, ...FILTERS.map(answerFilter)];
