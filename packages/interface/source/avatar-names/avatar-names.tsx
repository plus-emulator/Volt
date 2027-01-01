import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { followArrivedFriends } from './follow-arrived-friends.ts';

const NameTags = lazy(() => import('./name-tags.tsx'), { export: 'NameTags' });

export const AvatarNames = (props: Pick<RoomControls, 'friends' | 'player' | 'room' | 'selection' | 'view'>) => {
  const arrivedFriends = followArrivedFriends({ friends: props.friends.friends, room: props.room });
  const isUnselected = (roomIndex: number): boolean => roomIndex !== props.selection.avatar()?.roomIndex;
  const shownFriends = () => arrivedFriends().filter(isUnselected);
  const pointed = () => {
    const holder = props.selection.pointed();
    const isTagged = holder?.kind !== 'avatar' || arrivedFriends().includes(holder.id);
    return isTagged || !isUnselected(holder.id) ? [] : [holder.id];
  };
  return (
    <LoadedPanel when={shownFriends().length > 0 || pointed().length > 0}>
      <NameTags controls={props} arrivedFriends={shownFriends()} pointed={pointed()} />
    </LoadedPanel>
  );
};
