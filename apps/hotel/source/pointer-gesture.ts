const CLICK_TOLERANCE = 4;

export interface Gesture {
  readonly move: (event: PointerEvent) => void;
  readonly finish: (event: PointerEvent, isClick: boolean) => void;
  readonly cancel?: () => void;
}

export const followGesture = (element: HTMLElement, start: PointerEvent, gesture: Gesture): void => {
  const press = new AbortController();
  const { signal } = press;
  element.setPointerCapture(start.pointerId);
  element.addEventListener('pointermove', (event) => gesture.move(event), { signal });
  element.addEventListener(
    'pointerup',
    (event) => {
      press.abort();
      const distance = Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY);
      gesture.finish(event, distance < CLICK_TOLERANCE);
    },
    { signal },
  );
  element.addEventListener(
    'pointercancel',
    () => {
      press.abort();
      gesture.cancel?.();
    },
    { signal },
  );
};
