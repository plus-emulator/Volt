import type { LampSettings } from '@volt/scene';

const hasSameTypes = (first: ReadonlySet<number>, second: ReadonlySet<number>): boolean =>
  first.size === second.size && first.isSubsetOf(second);

export const hasSameLamps = (first: LampSettings | undefined, second: LampSettings | undefined): boolean => {
  if (!first || !second) return first === second;
  return (
    first.brightness === second.brightness &&
    first.reach === second.reach &&
    hasSameTypes(first.lampTypes, second.lampTypes) &&
    hasSameTypes(first.reversedLampTypes, second.reversedLampTypes)
  );
};
