import type { Avatar } from '@volt/world';
import { For } from 'solid-js';
import type { RoomControls } from '../room-controls.ts';
import { ARRIVAL_MILLISECONDS, followArrivedFriends } from './follow-arrived-friends.ts';
import { NameTag } from './name-tag.tsx';

const POINTED_MILLISECONDS = 3000;

export const AvatarNames = (props: Pick<RoomControls, 'friends' | 'player' | 'room' | 'selection' | 'view'>) => {
  const arrivedFriends = followArrivedFriends({ friends: props.friends.friends, room: props.room });
  const isUnselected = (roomIndex: number): boolean => roomIndex !== props.selection.avatar()?.roomIndex;
  const shownFriends = () => arrivedFriends().filter(isUnselected);
  const pointed = () => {
    const holder = props.selection.pointed();
    const isTagged = holder?.kind !== 'avatar' || arrivedFriends().includes(holder.id);
    return isTagged || !isUnselected(holder.id) ? [] : [holder.id];
  };
  const findPointedTime = ({ accountId, kind }: Avatar): number | undefined =>
    kind === 'player' && accountId === props.player.details?.id ? undefined : POINTED_MILLISECONDS;
  return (
    <>
      <For each={shownFriends()}>
        {(roomIndex) => (
          <NameTag
            isArrivedFriend
            roomIndex={roomIndex}
            controls={props}
            shownMilliseconds={() => ARRIVAL_MILLISECONDS}
          />
        )}
      </For>
      <For each={pointed()}>
        {(roomIndex) => <NameTag roomIndex={roomIndex} controls={props} shownMilliseconds={findPointedTime} />}
      </For>
    </>
  );
};
