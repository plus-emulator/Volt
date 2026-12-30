import type { Avatar } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { AvatarName } from '../avatar-name/avatar-name.tsx';
import { describeAvatarName } from '../avatar-name/describe-avatar-name.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeAroundAvatar } from '../following-frame/place-frame.ts';
import { isPhone } from '../is-phone.ts';
import { isTyping } from '../is-typing.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';
import styles from './avatar-menu.module.css';

interface AvatarMenuProps {
  readonly avatar: Avatar;
  readonly followAvatar: RoomView['followAvatar'];
  readonly children: SolidElement;
  readonly isOwn?: boolean;
  readonly isBlocked?: boolean;
  readonly mark?: SolidElement;
  readonly onOpenProfile?: () => void;
}

const [isFolded, setFolded] = createSignal(false);

export const AvatarMenu = (props: AvatarMenuProps) => {
  const [menu, setMenu] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const isBlocked = () => props.isBlocked ?? false;
  let hasAppeared = false;
  const appear = (): void => {
    hasAppeared = true;
    if (!isTyping()) menu()?.focus({ preventScroll: true });
  };
  const follow = (onMove: (point: ScreenPoint | undefined) => void): (() => void) =>
    props.followAvatar(props.avatar, (point) => {
      onMove(point);
      if (point && !hasAppeared) appear();
    });
  return (
    <FollowingFrame follow={follow} place={placeAroundAvatar} isClearOfCards>
      <nav
        ref={setMenu}
        class={styles['menu']}
        data-own={props.isOwn ? '' : undefined}
        tabindex={-1}
        aria-label={`Commands for ${describeAvatarName(props.avatar, isBlocked())}`}
      >
        <Show when={!isFolded()}>
          {props.mark && <span class={styles['mark']}>{props.mark}</span>}
          <Show
            when={!isBlocked() && !isPhone() && props.onOpenProfile}
            fallback={
              <strong class={styles['name']}>
                <AvatarName avatar={props.avatar} isBlocked={isBlocked()} />
              </strong>
            }
          >
            <button class={styles['name']} type="button" title="Open profile" onClick={() => props.onOpenProfile?.()}>
              {props.avatar.name}
            </button>
          </Show>
          <div class={styles['commands']}>{props.children}</div>
        </Show>
        <button
          class={styles['fold']}
          type="button"
          aria-label={isFolded() ? 'Unfold the menu' : 'Fold the menu'}
          aria-expanded={isFolded() ? 'false' : 'true'}
          onClick={() => setFolded(!isFolded())}
        />
      </nav>
    </FollowingFrame>
  );
};
