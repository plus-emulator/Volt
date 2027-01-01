import type { RoomCanvas } from '../room-view/room-canvas.ts';
import type { RoomZoom } from '../room-view/room-zoom.ts';

const MILLISECONDS_BETWEEN_TURNS = 150;
const MILLISECONDS_BETWEEN_SMALL_ZOOMS = 400;
const FULL_NOTCH_PIXELS = 50;

interface WheelTargets {
  readonly zoom: RoomZoom;
  readonly turnCarried: (step: number) => void;
}

const isFullNotch = ({ deltaMode, deltaY }: WheelEvent): boolean =>
  deltaMode !== WheelEvent.DOM_DELTA_PIXEL || Math.abs(deltaY) >= FULL_NOTCH_PIXELS;

export const followWheel = ({ element, place }: RoomCanvas, { turnCarried, zoom }: WheelTargets): void => {
  let lastTurnAt = 0;
  let lastZoomAt = Number.NEGATIVE_INFINITY;
  element.addEventListener(
    'wheel',
    (event) => {
      const { ctrlKey, deltaY, metaKey, timeStamp } = event;
      event.preventDefault();
      const step = -Math.sign(deltaY);
      if (step === 0) return;
      if (!ctrlKey && !metaKey) {
        if (timeStamp - lastTurnAt < MILLISECONDS_BETWEEN_TURNS) return;
        lastTurnAt = timeStamp;
        turnCarried(step);
      } else if (isFullNotch(event) || timeStamp - lastZoomAt >= MILLISECONDS_BETWEEN_SMALL_ZOOMS) {
        lastZoomAt = timeStamp;
        zoom.change(step, place.findSpot(event));
      }
    },
    { passive: false },
  );
};
