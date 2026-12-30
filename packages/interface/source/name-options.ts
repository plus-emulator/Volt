import type { SelectOption } from './select-field/select-field.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';
import type { TextReader } from './window-texts.tsx';

export interface KeyedOption<Value> {
  readonly value: Value;
  readonly title: WindowTextKey;
}

export const nameOptions = <Value>(
  options: readonly KeyedOption<Value>[],
  readText: TextReader,
): readonly SelectOption<Value>[] => options.map(({ title, value }) => ({ value, title: readText(title) }));
