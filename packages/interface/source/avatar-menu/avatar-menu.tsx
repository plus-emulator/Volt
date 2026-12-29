import type { Avatar } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeAroundAvatar } from '../following-frame/place-frame.ts';
import type { RoomView } from '../room-view.ts';
import styles from './avatar-menu.module.css';

interface AvatarMenuProps {
  readonly avatar: Avatar;
  readonly followAvatar: RoomView['followAvatar'];
  readonly children: SolidElement;
  readonly onOpenProfile?: () => void;
}

export const AvatarMenu = (props: AvatarMenuProps) => (
  <FollowingFrame follow={(onMove) => props.followAvatar(props.avatar, onMove)} place={placeAroundAvatar}>
    <nav class={styles['menu']} aria-label={`Commands for ${props.avatar.name}`}>
      <Show when={props.onOpenProfile} fallback={<strong class={styles['name']}>{props.avatar.name}</strong>}>
        <button class={styles['name']} type="button" title="Open profile" onClick={() => props.onOpenProfile?.()}>
          {props.avatar.name}
        </button>
      </Show>
      <div class={styles['commands']}>{props.children}</div>
    </nav>
  </FollowingFrame>
);
