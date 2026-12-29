const NAME_ORDER = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

export const compareNames = (one: { readonly name: string }, other: { readonly name: string }): number =>
  NAME_ORDER.compare(one.name, other.name);
