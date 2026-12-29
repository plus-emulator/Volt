import {
  type Guard,
  isListOf,
  isMissingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  type WiredBox,
  type WiredCategory,
} from '@volt/world';
import { check, choice, listOptions, number } from '../wired-fields/plain-fields.tsx';
import { furniture, players } from '../wired-fields/source-fields.tsx';
import { longText, text } from '../wired-fields/text-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { TEAMS } from './shared-choices.ts';
import type { WiredDescription } from './wired-description.ts';

type FieldType = 'check' | 'choice' | 'delay' | 'furni' | 'furniSource' | 'number' | 'team' | 'text' | 'userSource';

interface ServerField {
  readonly type: FieldType;
  readonly label: string;
  readonly slot: number | undefined;
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly default: number | undefined;
  readonly options: readonly string[] | undefined;
}

interface ServerForm {
  readonly kind: 'effect' | 'condition' | 'trigger';
  readonly code: number;
  readonly plugin: string;
  readonly fields: readonly ServerField[];
}

interface DescribedBox {
  readonly box: WiredBox;
  readonly description: WiredDescription;
}

const LONGEST_LINE = 100;

const CATEGORIES: Readonly<Record<ServerForm['kind'], WiredCategory>> = {
  effect: 'action',
  condition: 'condition',
  trigger: 'trigger',
};

const SLOT_COUNT = 64;

const isSlot = (value: unknown): value is number =>
  Number.isInteger(value) && isNumber(value) && value >= 0 && value < SLOT_COUNT;

const readForms = (forms: string): unknown => {
  try {
    return JSON.parse(forms);
  } catch {
    return undefined;
  }
};

const isServerForm = isRecordOf<ServerForm>({
  kind: isOneOf('effect', 'condition', 'trigger'),
  code: isNumber,
  plugin: isText,
  fields: isListOf(
    isRecordOf<ServerField>({
      type: isOneOf('check', 'choice', 'delay', 'furni', 'furniSource', 'number', 'team', 'text', 'userSource'),
      label: isText,
      slot: isMissingOr(isSlot),
      min: isMissingOr(isNumber),
      max: isMissingOr(isNumber),
      default: isMissingOr(isNumber),
      options: isMissingOr(isListOf(isText)),
    }),
  ),
});

const isAnything: Guard<unknown> = (value): value is unknown => value !== undefined;
const isFormList = isRecordOf<{ readonly editors: readonly unknown[] }>({ editors: isListOf(isAnything) });

const FIELD_MAKERS: Readonly<Partial<Record<FieldType, (field: Required<ServerField>) => WiredField>>> = {
  check: ({ label, slot = 0 }) => check(slot, label),
  choice: ({ label, options = [], slot = 0 }) => choice(slot, label, listOptions(options)),
  furniSource: ({ label }) => furniture(0, label),
  number: ({ label, max = 0, min = 0, slot = 0 }) => number(slot, label, { least: min, most: max }),
  team: ({ label, slot = 0 }) => choice(slot, label, TEAMS),
  text: ({ label, max = 0 }) => (max > LONGEST_LINE ? longText : text)(label, { longest: max }),
  userSource: ({ label }) => players(0, label),
};

const findForm = (forms: string, { category, code }: WiredBox): ServerForm | undefined => {
  if (forms === '') return undefined;
  const list = readForms(forms);
  return isFormList(list)
    ? list.editors.filter(isServerForm).find((form) => form.code === code && CATEGORIES[form.kind] === category)
    : undefined;
};

const readNumbers = ({ fields }: ServerForm, numbers: readonly number[]): readonly number[] => {
  const fieldsBySlot = new Map(fields.flatMap((field) => (field.slot === undefined ? [] : [[field.slot, field]])));
  return Array.from(Array(Math.max(-1, ...fieldsBySlot.keys()) + 1).keys(), (slot) => {
    const { default: usual = 0, max = 0, min = 0 } = fieldsBySlot.get(slot) ?? {};
    const value = numbers[slot] ?? usual;
    return value >= min && value <= max ? value : usual;
  });
};

export const describeServerBox = (box: WiredBox, forms: string): DescribedBox | undefined => {
  const form = findForm(forms, box);
  if (!form) return undefined;
  const { fields, plugin } = form;
  const pickField = fields.find(({ type }) => type === 'furni');
  return {
    box: {
      ...box,
      mostPicks: pickField?.max ?? box.mostPicks,
      settings: { ...box.settings, numbers: readNumbers(form, box.settings.numbers) },
      usualSettings: { ...box.usualSettings, numbers: readNumbers(form, []) },
    },
    description: {
      title: `Box of ${plugin}`,
      fields: fields.flatMap((field) => FIELD_MAKERS[field.type]?.(field) ?? []),
      isImmediate: !fields.some(({ type }) => type === 'delay'),
      hasPicks: () => pickField !== undefined,
    },
  };
};
