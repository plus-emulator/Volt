import type { GroupDetails } from '@volt/world';
import { type Accessor, createEffect } from 'solid-js';
import { followSource } from './follow-source.ts';
import type { GroupControls } from './group-controls.ts';

export const followGroupDetails = (
  { commands, groups }: Pick<GroupControls, 'commands' | 'groups'>,
  readGroupId: Accessor<number | undefined>,
): Accessor<GroupDetails | undefined> => {
  createEffect(readGroupId, (groupId) => {
    if (groupId === undefined) return undefined;
    commands.watch(groupId);
    return () => commands.stopWatching(groupId);
  });
  return followSource(groups, ({ detailsById }) => {
    const groupId = readGroupId();
    return groupId === undefined ? undefined : detailsById.get(groupId);
  });
};
