import type { Avatar } from '@volt/world';
import { createSignal, type Element as SolidElement } from 'solid-js';
import bubbleStyles from '../avatar-menu/avatar-bubble.module.css';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnScreen } from '../following-frame/place-frame.ts';
import { holdFocus } from '../panel/hold-focus.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';
import styles from './bot-bubble.module.css';

interface BotBubbleProps {
  readonly bot: Avatar;
  readonly title: string;
  readonly followAvatar: RoomView['followAvatar'];
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const BotBubble = (props: BotBubbleProps) => {
  const [bubble, setBubble] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const standStill = (onMove: (point: ScreenPoint | undefined) => void): (() => void) => {
    let isPlaced = false;
    return props.followAvatar(props.bot, (point) => {
      if (!point || !isPlaced) onMove(point);
      isPlaced = point !== undefined;
    });
  };
  holdFocus(bubble, () => props.onClose());
  return (
    <FollowingFrame follow={standStill} place={placeOnScreen}>
      <section
        ref={setBubble}
        class={[bubbleStyles['bubble'], styles['bubble']]}
        tabindex={-1}
        aria-label={props.title}
      >
        <h2 class={styles['title']}>{props.title}</h2>
        <div class={styles['items']}>{props.children}</div>
      </section>
    </FollowingFrame>
  );
};
