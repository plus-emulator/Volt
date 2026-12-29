import type { Friends } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { RelationshipIcon } from './relationship-icon.tsx';

interface RelationshipMarkProps {
  readonly friends: Friends;
  readonly accountId: number;
}

export const RelationshipMark = (props: RelationshipMarkProps) => {
  const relationship = followSource(
    props.friends,
    ({ friendsById }) => friendsById.get(props.accountId)?.relationship ?? 'none',
  );
  return (
    <Show when={relationship() !== 'none'}>
      <RelationshipIcon relationship={relationship()} />
    </Show>
  );
};
