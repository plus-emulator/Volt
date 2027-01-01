import type { Avatar } from '@volt/world';
import { For } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { ARRIVAL_MILLISECONDS } from './follow-arrived-friends.ts';
import { NameTag } from './name-tag.tsx';

const POINTED_MILLISECONDS = 3000;

interface NameTagsProps {
  readonly controls: Pick<HotelControls, 'friends' | 'player' | 'room' | 'view'>;
  readonly arrivedFriends: readonly number[];
  readonly pointed: readonly number[];
}

export const NameTags = (props: NameTagsProps) => {
  const findPointedTime = ({ accountId, kind }: Avatar): number | undefined =>
    kind === 'player' && accountId === props.controls.player.details?.id ? undefined : POINTED_MILLISECONDS;
  return (
    <>
      <For each={props.arrivedFriends}>
        {(roomIndex) => (
          <NameTag
            isArrivedFriend
            roomIndex={roomIndex}
            controls={props.controls}
            shownMilliseconds={() => ARRIVAL_MILLISECONDS}
          />
        )}
      </For>
      <For each={props.pointed}>
        {(roomIndex) => <NameTag roomIndex={roomIndex} controls={props.controls} shownMilliseconds={findPointedTime} />}
      </For>
    </>
  );
};
