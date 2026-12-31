export const nameKnown = <Value extends number>(
  known: readonly Value[],
  value: number,
  name: (known: Value) => string,
): string => {
  const found = known.find((candidate) => candidate === value);
  return found === undefined ? String(value) : name(found);
};
