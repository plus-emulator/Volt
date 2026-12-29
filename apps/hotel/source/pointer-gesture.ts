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
  const listen = (type: 'pointermove' | 'pointerup' | 'pointercancel', act: (event: PointerEvent) => void): void =>
    element.addEventListener(
      type,
      (event) => {
        if (event.pointerId === start.pointerId) act(event);
      },
      { signal },
    );
  const cancel = (): void => {
    press.abort();
    gesture.cancel?.();
  };
  element.setPointerCapture(start.pointerId);
  element.addEventListener('pointerdown', cancel, { signal });
  listen('pointermove', (event) => {
    measure(event);
    gesture.move(event, isClick);
  });
  listen('pointerup', (event) => {
    press.abort();
    measure(event);
    gesture.finish(event, isClick);
  });
  listen('pointercancel', cancel);
};
