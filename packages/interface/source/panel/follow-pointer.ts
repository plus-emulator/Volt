export interface Grip {
  readonly hold: (event: PointerEvent) => void;
  readonly drag: (event: PointerEvent) => void;
  readonly drop: () => void;
}

export const followPointer = (findGrip: () => Grip | undefined) => ({
  onPointerDown: (event: PointerEvent): void => {
    const grip = findGrip();
    if (!grip || !(event.currentTarget instanceof HTMLElement)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.hold(event);
  },
  onPointerMove: (event: PointerEvent): void => findGrip()?.drag(event),
  onLostPointerCapture: (): void => findGrip()?.drop(),
});
