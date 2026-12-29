import type { Avatar } from '@volt/world';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { BlockButton } from '../block-button/block-button.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface RestraintButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
}

export const RestraintButtons = (props: RestraintButtonsProps) => {
  const { friends, moderation, player, room, safety } = props.people;
  const isIgnored = followSource(player, ({ ignoredIds }) => ignoredIds.has(props.target.accountId));
  const toggleIgnoring = (): void =>
    (isIgnored() ? moderation.stopIgnoring : moderation.ignore)(props.target.accountId);
  const report = (): void => {
    const { accountId, name } = props.target;
    safety.reports.start({ kind: 'player', accountId, name, roomId: room.visit.roomId, speechId: undefined });
  };
  return (
    <MenuGroup look="restraints">
      <PushButton onPress={toggleIgnoring}>{isIgnored() ? 'Listen' : 'Ignore'}</PushButton>
      <BlockButton accountId={props.target.accountId} controls={safety} friends={friends.friends} />
      <PushButton onPress={report}>Report</PushButton>
    </MenuGroup>
  );
};
