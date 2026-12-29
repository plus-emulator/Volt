import type { Companions, PetCondition } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from '../follow-source.ts';

export const followCondition = (
  companions: Companions,
  readPetId: () => number,
): Accessor<PetCondition | undefined> => {
  const latestCondition = followSource(companions, ({ petCondition }) => petCondition);
  return () => (latestCondition()?.id === readPetId() ? latestCondition() : undefined);
};
