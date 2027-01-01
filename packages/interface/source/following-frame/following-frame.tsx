import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import { claimHighestLayer, raiseLayer } from '../panel/layers.ts';
import type { ScreenPoint } from '../room-view.ts';
import styles from './following-frame.module.css';
import { type FramePlacer, type FrameSize, measureFrame } from './place-frame.ts';

interface FollowingFrameProps {
  readonly follow: (onMove: (point: ScreenPoint | undefined) => void) => () => void;
  readonly place: FramePlacer;
  readonly children: SolidElement;
  readonly isClearOfCards?: boolean;
  readonly isOverWindows?: boolean;
}

interface FrameShift {
  readonly point: ScreenPoint;
  readonly edge: ScreenPoint;
}

const shiftFrame = (frame: HTMLElement, { width }: FrameSize, { edge, point }: FrameShift): void => {
  const pointerShift = point.x - edge.x;
  frame.style.setProperty('--pointer-shift', `${pointerShift}px`);
  frame.toggleAttribute('data-beside', Math.abs(pointerShift) > width / 2);
  frame.style.translate = `round(calc(${edge.x}px - 50%), 1px) round(calc(${edge.y}px - 100%), 1px)`;
};

export const FollowingFrame = (props: FollowingFrameProps) => {
  const [frame, setFrame] = createSignal<HTMLElement>();
  const [layer, setLayer] = createSignal(props.isOverWindows ? claimHighestLayer() : undefined);
  const raise = (): void => {
    if (props.isOverWindows) setLayer((shown) => raiseLayer(shown ?? 0));
  };

  onSettled(() => {
    const element = frame();
    if (!element) return undefined;
    let shownPoint: ScreenPoint | undefined;
    let size: FrameSize = { width: 0, height: 0, areaWidth: 0, areaHeight: 0, cards: [] };
    const move = (point: ScreenPoint | undefined): void => {
      element.hidden = !point;
      if (point) shiftFrame(element, size, { point, edge: props.place(point, size) });
    };
    const fitter = new ResizeObserver(() => {
      const area = element.offsetParent;
      if (area && size.areaWidth === 0) fitter.observe(area);
      size = measureFrame(element, props.isClearOfCards === true);
      move(shownPoint);
    });
    fitter.observe(element);
    if (props.isClearOfCards) {
      for (const card of document.querySelectorAll('[data-keep-clear]')) fitter.observe(card);
    }
    const stopFollowing = props.follow((point) => {
      shownPoint = point;
      if (!point || !element.hasAttribute('data-held')) move(point);
    });
    const hold = ({ type }: PointerEvent): void => {
      element.toggleAttribute('data-held', type === 'pointerenter');
      move(shownPoint);
    };
    element.addEventListener('pointerenter', hold);
    element.addEventListener('pointerleave', hold);
    return () => {
      fitter.disconnect();
      stopFollowing();
    };
  });

  return (
    <div ref={setFrame} class={styles['frame']} style={{ 'z-index': layer() }} hidden onPointerDown={raise}>
      {props.children}
    </div>
  );
};
