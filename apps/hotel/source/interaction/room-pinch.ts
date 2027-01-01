import type { Point } from '@volt/scene';
import type { RoomCanvas } from '../room-view/room-canvas.ts';
import type { RoomZoom } from '../room-view/room-zoom.ts';

interface Pinch {
  readonly span: number;
  readonly level: number;
}

const measureSpan = (fingers: ReadonlyMap<number, Point>): number => {
  const [first, second] = fingers.values();
  return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;
};

const findMiddle = (fingers: ReadonlyMap<number, Point>): Point => {
  const [first = { x: 0, y: 0 }, second = first] = fingers.values();
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
};

export const followPinch = ({ element, place }: RoomCanvas, zoom: RoomZoom): void => {
  const fingers = new Map<number, Point>();
  let pinch: Pinch | undefined;
  const begin = (): void => {
    const span = measureSpan(fingers);
    pinch = span ? { span, level: zoom.level() } : undefined;
  };
  const lift = ({ pointerId }: PointerEvent): void => {
    fingers.delete(pointerId);
    begin();
  };
  element.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    fingers.set(event.pointerId, place.findSpot(event));
    begin();
  });
  element.addEventListener('pointermove', (event) => {
    if (!fingers.has(event.pointerId)) return;
    fingers.set(event.pointerId, place.findSpot(event));
    const span = measureSpan(fingers);
    if (pinch && span) zoom.show(pinch.level + Math.round(Math.log2(span / pinch.span)), findMiddle(fingers));
  });
  element.addEventListener('pointerup', lift);
  element.addEventListener('pointercancel', lift);
};
