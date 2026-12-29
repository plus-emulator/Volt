import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface Source {
  readonly subscribe: (listener: () => void) => () => void;
}

export const followSource = <Followed extends Source, Value>(
  source: Followed,
  read: (source: Followed) => Value,
): Accessor<Value> => {
  const [value, setValue] = createSignal<Value>(() => read(source), { ownedWrite: true });
  onCleanup(source.subscribe(() => setValue(() => read(source))));
  return value;
};
