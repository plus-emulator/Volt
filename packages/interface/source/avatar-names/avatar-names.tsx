import { For, Show } from 'solid-js';
import { AvatarName } from '../avatar-name/avatar-name.tsx';
import { followBlocked } from '../avatar-name/follow-blocked.ts';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import { RelationshipMark } from '../relationship-icon/relationship-mark.tsx';
import type { RoomControls } from '../room-controls.ts';
import styles from './avatar-names.module.css';
import { followArrivedFriends } from './follow-arrived-friends.ts';

export const AvatarNames = (props: Pick<RoomControls, 'friends' | 'room' | 'safety' | 'selection' | 'view'>) => {
  const arrivedFriends = followArrivedFriends({ friends: props.friends.friends, room: props.room });
  const isBlocked = followBlocked(props.safety.blockList);
  const pointedIndexes = (): readonly number[] => {
    const holder = props.selection.pointed();
    return holder?.kind === 'avatar' ? [holder.id] : [];
  };
  const shownIndexes = () =>
    [...new Set([...pointedIndexes(), ...arrivedFriends()])].filter(
      (roomIndex) => roomIndex !== props.selection.avatar()?.roomIndex,
    );
  const isFriend = (roomIndex: number): boolean => arrivedFriends().includes(roomIndex);
  return (
    <For each={shownIndexes()}>
      {(roomIndex) => {
        const shownAvatar = followSource(props.room, (room) => room.avatars.get(roomIndex));
        return (
          <Show when={shownAvatar()}>
            {(avatar) => (
              <FollowingFrame
                place={placeOnHead}
                follow={(onMove) => props.view.followHolder({ kind: 'avatar', id: roomIndex }, onMove)}
              >
                <span class={[styles['name'], isFriend(roomIndex) && styles['friend']]}>
                  <Show when={avatar().kind === 'player'}>
                    <RelationshipMark friends={props.friends.friends} accountId={avatar().accountId} />
                  </Show>
                  <AvatarName avatar={avatar()} isBlocked={isBlocked(avatar())} />
                </span>
              </FollowingFrame>
            )}
          </Show>
        );
      }}
    </For>
  );
};
