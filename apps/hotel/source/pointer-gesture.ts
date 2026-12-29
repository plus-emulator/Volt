const MOUSE_TOLERANCE = 4;
const FINGER_TOLERANCE = 10;

export interface Gesture {
  readonly move: (event: PointerEvent, isClick: boolean) => void;
  readonly finish: (event: PointerEvent, isClick: boolean) => void;
  readonly cancel?: () => void;
}

export const followGesture = (element: HTMLElement, start: PointerEvent, gesture: Gesture): void => {
  const press = new AbortController();
  const { signal } = press;
  const tolerance = start.pointerType === 'mouse' ? MOUSE_TOLERANCE : FINGER_TOLERANCE;
  let isClick = true;
  const measure = ({ clientX, clientY }: PointerEvent): void => {
    isClick &&= Math.hypot(clientX - start.clientX, clientY - start.clientY) < tolerance;
  };
  element.setPointerCapture(start.pointerId);
  element.addEventListener(
    'pointermove',
    (event) => {
      measure(event);
      gesture.move(event, isClick);
    },
    { signal },
  );
  element.addEventListener(
    'pointerup',
    (event) => {
      press.abort();
      measure(event);
      gesture.finish(event, isClick);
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
