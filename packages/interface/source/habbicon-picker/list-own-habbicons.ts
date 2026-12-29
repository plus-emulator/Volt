import { type Habbicon, type Habbicons, isOwnedHabbicon, listHabbicons } from '@volt/world';

export const listOwnHabbicons = ({ recentIds, sets = [] }: Habbicons): readonly Habbicon[] => {
  const measureAge = ({ id, state }: Habbicon): number => {
    if (state === 'favourite') return -1;
    const age = recentIds.indexOf(id);
    return age === -1 ? recentIds.length : age;
  };
  return sets
    .flatMap(listHabbicons)
    .filter(isOwnedHabbicon)
    .toSorted((first, second) => measureAge(first) - measureAge(second));
};
