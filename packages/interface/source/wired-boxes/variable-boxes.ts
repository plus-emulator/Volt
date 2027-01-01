import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import { STACK_HOLDER } from '../wired-fields/holder-choice.tsx';
import { noteWith, usage } from '../wired-fields/note.tsx';
import { check, checks, radios, titled } from '../wired-fields/plain-fields.tsx';
import { text, variableName } from '../wired-fields/text-fields.tsx';
import { section, shownWhen } from '../wired-fields/section.tsx';
import { sharedVariable, variable } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { EVERY_HOLDER, LONGEST_VARIABLE_NAME } from './shared-choices.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_QUEST = 500;
const TASK_LIMITS = { longest: 100, part: 1, placeholder: ownWords('1234..') };

const name = variableName('wiredfurni.params.variables.variable_name', { longest: LONGEST_VARIABLE_NAME });
const code = (title: FieldText, longest: number) => text(title, { longest, part: 1 });
const value = (at: number) =>
  checks('wiredfurni.params.variables.settings', [check(at, 'wiredfurni.params.variables.settings.has_value')]);
const kept = (at: number, choices: readonly (0 | 1 | 10 | 11)[]) =>
  radios(
    'wiredfurni.params.variables.availability',
    at,
    titled(choices, (choice) => `wiredfurni.params.variables.availability.${choice}`),
  );

const currentValue = shownWhen(
  ({ box }) => box.suggestions.roomValue !== undefined,
  [
    section('wiredfurni.params.variables.inspection', [
      noteWith('wiredfurni.params.variables.inspection.current_value', ({ box }) => ({
        value: `${box.suggestions.roomValue}`,
      })),
    ]),
  ],
);

const variableBox = (...fields: readonly WiredField[]) => describeWith({ link: 'variable' }, ...fields);

export const VARIABLE_BOXES: WiredDescriptions = {
  0: variableBox(name, value(0), kept(1, [1, 10])),
  1: variableBox(name, value(1), kept(0, [0, 10, 11])),
  2: variableBox(name, currentValue, kept(0, [1, 10, 11])),
  3: variableBox(name, value(0)),
  4: variableBox(
    name,
    sharedVariable(0),
    checks('wiredfurni.params.variables.settings', [check(0, 'wiredfurni.params.variables.settings.read_only')]),
  ),
  5: variableBox(name, code('wiredfurni.params.variables.quest_name', LONGEST_QUEST)),
  6: variableBox(name, code('wiredfurni.params.variables.quest_chain_name', LONGEST_QUEST)),
  7: variableBox(name, variable({ slot: 0 })),
  8: variableBox(name, text('wiredfurni.params.variables.daily_task_name', TASK_LIMITS)),
  9: describeWith(
    { link: 'variable', holder: { holderAt: 0, holders: EVERY_HOLDER } },
    usage('wiredfurni.params.variables.pointer.usage_info'),
    name,
    variable({ slot: 0, holder: STACK_HOLDER }, 'wiredfurni.params.variables.pointer.accessor'),
  ),
};
