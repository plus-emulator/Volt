import { isListOf, isMissingOr, isNumber, isOneOf, isRecordOf, isText } from './guards.ts';

export interface ServerField {
  readonly type: 'check' | 'choice' | 'delay' | 'furni' | 'furniSource' | 'number' | 'team' | 'text' | 'userSource';
  readonly label: string;
  readonly slot: number | undefined;
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly default: number | undefined;
  readonly options: readonly string[] | undefined;
}

export interface ServerForm {
  readonly kind: 'effect' | 'condition' | 'trigger';
  readonly code: number;
  readonly fields: readonly ServerField[];
}

const MOST_FORMS = 1000;
const MOST_FIELDS = 24;
const MOST_OPTIONS = 32;
const MOST_SLOTS = 64;
const LONGEST_LABEL = 100;
const LONGEST_TEXT = 1000;

const isLabel = (value: unknown): value is string => isText(value) && value.length <= LONGEST_LABEL;

const isSlot = (value: unknown): value is number =>
  isNumber(value) && Number.isInteger(value) && value >= 0 && value < MOST_SLOTS;

const isField = isRecordOf<ServerField>({
  type: isOneOf('check', 'choice', 'delay', 'furni', 'furniSource', 'number', 'team', 'text', 'userSource'),
  label: isLabel,
  slot: isMissingOr(isSlot),
  min: isMissingOr(isNumber),
  max: isMissingOr(isNumber),
  default: isMissingOr(isNumber),
  options: isMissingOr(isListOf(isLabel, MOST_OPTIONS)),
});

const hasFittingText = ({ max = 0, type }: ServerField): boolean => type !== 'text' || max <= LONGEST_TEXT;

const isServerForm = isRecordOf<ServerForm>({
  kind: isOneOf('effect', 'condition', 'trigger'),
  code: isNumber,
  fields: isListOf(isField, MOST_FIELDS),
});

const isAnything = (value: unknown): value is unknown => value !== undefined;
const isFormList = isRecordOf<{ readonly editors: readonly unknown[] }>({ editors: isListOf(isAnything) });

export const readServerForms = (text: string): readonly ServerForm[] => {
  const list: unknown = JSON.parse(text);
  if (!isFormList(list)) return [];
  return list.editors
    .slice(0, MOST_FORMS)
    .filter(isServerForm)
    .filter(({ fields }) => fields.every(hasFittingText));
};
