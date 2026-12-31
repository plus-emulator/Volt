import type { FieldText } from '../wired-fields/field-text.ts';
import { note } from '../wired-fields/note.tsx';
import { radios } from '../wired-fields/plain-fields.tsx';
import { namedText } from '../wired-fields/text-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';

const LONGEST_DELIMITER = 5;

interface NameCounts {
  readonly one: FieldText;
  readonly many: FieldText;
}

export const NAMES: NameCounts = {
  one: 'wiredfurni.params.texts.placeholder_type.1',
  many: 'wiredfurni.params.texts.placeholder_type.2',
};
export const PLAYER_NAMES: NameCounts = {
  one: 'wiredfurni.params.texts.placeholder_type.user.1',
  many: 'wiredfurni.params.texts.placeholder_type.user.2',
};
export const FURNITURE_NAMES: NameCounts = {
  one: 'wiredfurni.params.texts.placeholder_type.furni.1',
  many: 'wiredfurni.params.texts.placeholder_type.furni.2',
};

export const manyNames = ({ many, one }: NameCounts): WiredField =>
  radios('wiredfurni.params.texts.placeholder_type', 0, [
    { value: 0, title: one },
    {
      value: 1,
      title: many,
      below: [namedText('wiredfurni.params.texts.select_delimiter', { longest: LONGEST_DELIMITER, part: 1 })],
    },
  ]);

export const asText = (title: FieldText, at: number): WiredField =>
  radios(title, at, [
    { value: 0, title: 'wiredfurni.params.texts.variable_display_type.1' },
    {
      value: 1,
      title: 'wiredfurni.params.texts.variable_display_type.2',
      below: [note('wiredfurni.params.texts.variable_display_type.2.info')],
    },
  ]);
