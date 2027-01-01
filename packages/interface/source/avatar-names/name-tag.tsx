import type { Avatar } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { AvatarName } from '../avatar-name/avatar-name.tsx';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import type { FramePlacer } from '../following-frame/place-frame.ts';
import { RelationshipMark } from '../relationship-icon/relationship-mark.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { FADE_MILLISECONDS } from './follow-arrived-friends.ts';
import styles from './avatar-names.module.css';

const POINTER_SPACE = 11;

const placeOverHead: FramePlacer = ({ x, y }) => ({ x, y: y - POINTER_SPACE });

interface NameTagProps {
  readonly controls: Pick<HotelControls, 'friends' | 'room' | 'view'>;
  readonly roomIndex: number;
  readonly isArrivedFriend?: boolean;
  readonly shownMilliseconds: (avatar: Avatar) => number | undefined;
}

export const NameTag = (props: NameTagProps) => {
  const { friends, room, view } = props.controls;
  const shownAvatar = followSource(room, ({ avatars }) => avatars.get(props.roomIndex));
  const [tag, setTag] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const fadeDelay = createMemo(() => {
    const avatar = shownAvatar();
    return avatar && props.shownMilliseconds(avatar);
  });
  createEffect(
    () => ({ delay: fadeDelay(), element: tag() }),
    ({ delay, element }) => {
      if (delay) element?.animate({ opacity: [1, 0] }, { delay, duration: FADE_MILLISECONDS, fill: 'forwards' });
    },
  );
  return (
    <Show when={shownAvatar()}>
      {(avatar) => (
        <FollowingFrame
          place={placeOverHead}
          follow={(onMove) => view.followHolderFrame({ kind: 'avatar', id: props.roomIndex }, onMove)}
        >
          <span ref={setTag} class={[styles['name'], props.isArrivedFriend && styles['friend']]}>
            <Show when={avatar().kind === 'player'}>
              <RelationshipMark friends={friends.friends} accountId={avatar().accountId} />
            </Show>
            <AvatarName avatar={avatar()} />
          </span>
        </FollowingFrame>
      )}
    </Show>
  );
};
