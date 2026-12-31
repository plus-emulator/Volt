export const hasSameItems = <Item>(first: readonly Item[], second: readonly Item[]): boolean =>
  first.length === second.length && first.every((item, place) => item === second[place]);
