import type { Avatar, Relationship } from '@volt/world';
import { For, Show } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import type { RoomControls } from '../room-controls.ts';
import styles from './avatar-names.module.css';
import { followArrivedFriends } from './follow-arrived-friends.ts';

export const AvatarNames = (props: Pick<RoomControls, 'friends' | 'room' | 'selection' | 'view'>) => {
  const arrivedFriends = followArrivedFriends({ friends: props.friends.friends, room: props.room });
  const pointedIndexes = (): readonly number[] => {
    const holder = props.selection.pointed();
    return holder?.kind === 'avatar' ? [holder.id] : [];
  };
  const shownIndexes = () =>
    [...new Set([...pointedIndexes(), ...arrivedFriends()])].filter(
      (roomIndex) => roomIndex !== props.selection.avatar()?.roomIndex,
    );
  const isFriend = (roomIndex: number): boolean => arrivedFriends().includes(roomIndex);
  const findRelationship = ({ accountId, kind }: Avatar): Relationship | undefined => {
    const relationship = kind === 'player' && props.friends.friends.friendsById.get(accountId)?.relationship;
    return relationship && relationship !== 'none' ? relationship : undefined;
  };
  return (
    <For each={shownIndexes()}>
      {(roomIndex) => (
        <Show when={props.room.avatars.get(roomIndex)}>
          {(avatar) => (
            <FollowingFrame
              place={placeOnHead}
              follow={(onMove) => props.view.followHolder({ kind: 'avatar', id: roomIndex }, onMove)}
            >
              <span class={[styles['name'], isFriend(roomIndex) && styles['friend']]}>
                <Show when={findRelationship(avatar())}>
                  {(relationship) => <RelationshipIcon relationship={relationship()} />}
                </Show>
                {avatar().name}
              </span>
            </FollowingFrame>
          )}
        </Show>
      )}
    </For>
  );
};
