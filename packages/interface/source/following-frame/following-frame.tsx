import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import type { ScreenPoint } from '../room-view.ts';
import styles from './following-frame.module.css';
import type { FramePlacer } from './place-frame.ts';

interface FollowingFrameProps {
  readonly follow: (onMove: (point: ScreenPoint | undefined) => void) => () => void;
  readonly place: FramePlacer;
  readonly children: SolidElement;
}

export const FollowingFrame = (props: FollowingFrameProps) => {
  const [frame, setFrame] = createSignal<HTMLElement>();

  onSettled(() => {
    const element = frame();
    if (!element) return undefined;
    let shownPoint: ScreenPoint | undefined;
    const move = (point: ScreenPoint | undefined): void => {
      shownPoint = point;
      element.hidden = !point;
      if (!point) return;
      const { x, y } = props.place(point, element);
      const pointerShift = point.x - x;
      element.style.setProperty('--pointer-shift', `${pointerShift}px`);
      element.toggleAttribute('data-beside', Math.abs(pointerShift) > element.offsetWidth / 2);
      element.style.translate = `calc(${x}px - 50%) calc(${y}px - 100%)`;
    };
    const fitter = new ResizeObserver(() => move(shownPoint));
    fitter.observe(element);
    const stopFollowing = props.follow(move);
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
