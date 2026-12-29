import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupLink } from '../group-link/group-link.tsx';

interface FavouriteGroupProps {
  readonly id: number;
  readonly name: string;
  readonly controls: GroupControls;
}

export const FavouriteGroup = (props: FavouriteGroupProps) => {
  const badges = followSource(props.controls.groups, (groups) => groups.badgesByGroupId);
  createEffect(
    () => props.id,
    (groupId) => {
      if (!props.controls.groups.badgesByGroupId.has(groupId)) props.controls.commands.requestRoomBadges();
    },
  );
  return (
    <GroupLink
      group={{ id: props.id, name: props.name, badge: badges().get(props.id) }}
      note="Favourite group"
      controls={props.controls}
    />
  );
};
