import type { RelationshipSummary } from '@volt/world';
import { type Accessor, createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { ProfileControls } from '../profile-controls.ts';

export const followRelationships = (
  { commands, profile }: ProfileControls,
  readAccountId: () => number,
): Accessor<readonly RelationshipSummary[]> => {
  const relationships = followSource(profile, (source) => source.findRelationships(readAccountId()));
  createEffect(readAccountId, (accountId) => commands.requestRelationships(accountId));
  return relationships;
};
