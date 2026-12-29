export const putNewFirst = <Thing>(things: readonly Thing[], isNew: (thing: Thing) => boolean): readonly Thing[] => {
  const { fresh = [], known = [] } = Object.groupBy(things, (thing) => (isNew(thing) ? 'fresh' : 'known'));
  return [...fresh, ...known];
};
