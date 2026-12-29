import { createSignal, For, onSettled } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { AvatarPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';
import styles from './avatar-parts.module.css';

interface AvatarPartsProps {
  readonly parts: ContributionList<AvatarPart>;
  readonly followAvatar: RoomView['followAvatar'];
}

interface FollowingPartProps {
  readonly part: AvatarPart;
  readonly followAvatar: RoomView['followAvatar'];
}

const keepInView = ({ x, y }: ScreenPoint, frame: HTMLElement): ScreenPoint => {
  const halfWidth = frame.offsetWidth / 2;
  const viewWidth = frame.offsetParent?.clientWidth ?? 0;
  return { x: Math.max(halfWidth, Math.min(viewWidth - halfWidth, x)), y: Math.max(frame.offsetHeight, y) };
};

const FollowingPart = (props: FollowingPartProps) => {
  const { component: Part, isKeptInView, playerId } = props.part;
  const [frame, setFrame] = createSignal<HTMLElement>();

  onSettled(() => {
    const element = frame();
    if (!element) return undefined;
    return props.followAvatar(playerId, (head) => {
      element.hidden = !head;
      if (!head) return;
      const { x, y } = isKeptInView ? keepInView(head, element) : head;
      element.style.translate = `calc(${x}px - 50%) calc(${y}px - 100%)`;
    });
  });

  return (
    <div ref={setFrame} class={styles['frame']} hidden>
      <Part />
    </div>
  );
};

export const AvatarParts = (props: AvatarPartsProps) => {
  const parts = followSource(props.parts, ({ entries }) => entries);
  return <For each={parts()}>{(part) => <FollowingPart part={part} followAvatar={props.followAvatar} />}</For>;
};
