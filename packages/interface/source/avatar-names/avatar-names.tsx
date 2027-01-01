import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { followArrivedFriends } from './follow-arrived-friends.ts';

const NameTags = lazy(() => import('./name-tags.tsx'), { export: 'NameTags' });

interface AvatarNamesProps {
  readonly controls: Pick<HotelControls, 'friends' | 'player' | 'room' | 'selection' | 'view'>;
}

export const AvatarNames = (props: AvatarNamesProps) => {
  const arrivedFriends = followArrivedFriends({ friends: props.controls.friends.friends, room: props.controls.room });
  const isUnselected = (roomIndex: number): boolean => roomIndex !== props.controls.selection.avatar()?.roomIndex;
  const shownFriends = () => arrivedFriends().filter(isUnselected);
  const pointed = () => {
    const holder = props.controls.selection.pointed();
    const isTagged = holder?.kind !== 'avatar' || arrivedFriends().includes(holder.id);
    return isTagged || !isUnselected(holder.id) ? [] : [holder.id];
  };
  return (
    <LoadedPanel when={shownFriends().length > 0 || pointed().length > 0}>
      <NameTags controls={props.controls} arrivedFriends={shownFriends()} pointed={pointed()} />
    </LoadedPanel>
  );
};
