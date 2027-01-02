import type { SelectOption } from './select-field/select-field.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';
import type { TextReader } from './window-texts.tsx';

interface KeyedOption<Value> {
  readonly value: Value;
  readonly key: WindowTextKey;
}

export type NamedOption<Value> = KeyedOption<Value> | SelectOption<Value>;

export const nameOptions = <Value>(
  options: readonly NamedOption<Value>[],
  readText: TextReader,
): readonly SelectOption<Value>[] =>
  options.map((option) => ('key' in option ? { value: option.value, title: readText(option.key) } : option));
