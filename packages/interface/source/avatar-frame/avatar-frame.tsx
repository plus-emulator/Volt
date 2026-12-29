import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import type { FollowedAvatar, RoomView, ScreenPoint } from '../room-view.ts';
import styles from './avatar-frame.module.css';
import type { FramePlacer } from './place-frame.ts';

interface AvatarFrameProps {
  readonly avatar: FollowedAvatar;
  readonly followAvatar: RoomView['followAvatar'];
  readonly place: FramePlacer;
  readonly children: SolidElement;
}

export const AvatarFrame = (props: AvatarFrameProps) => {
  const [frame, setFrame] = createSignal<HTMLElement>();

  onSettled(() => {
    const element = frame();
    if (!element) return undefined;
    let shownHead: ScreenPoint | undefined;
    const follow = (head: ScreenPoint | undefined): void => {
      shownHead = head;
      element.hidden = !head;
      if (!head) return;
      const { x, y } = props.place(head, element);
      element.style.translate = `calc(${x}px - 50%) calc(${y}px - 100%)`;
    };
    const fitter = new ResizeObserver(() => follow(shownHead));
    fitter.observe(element);
    const stopFollowing = props.followAvatar(props.avatar, follow);
    return () => {
      fitter.disconnect();
      stopFollowing();
    };
  });

  return (
    <div ref={setFrame} class={styles['frame']} hidden>
      {props.children}
    </div>
  );
};
