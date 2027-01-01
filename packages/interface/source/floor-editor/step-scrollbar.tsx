import styles from './step-scrollbar.module.css';

interface StepScrollbarProps {
  readonly direction: 'upright' | 'lying';
  readonly place: number;
  readonly shownLength: number;
  readonly fullLength: number;
  readonly onMove: (place: number) => void;
  readonly onTurn: (distance: number) => void;
}

interface Grip {
  readonly pointerPlace: number;
  readonly place: number;
  readonly pixelsPerPixel: number;
}

type PartEvent = PointerEvent & { readonly currentTarget: HTMLElement };

const STEP = 15;
const AXES = {
  upright: { pointer: 'clientY', edge: 'top', size: 'height' },
  lying: { pointer: 'clientX', edge: 'left', size: 'width' },
} as const;

export const StepScrollbar = (props: StepScrollbarProps) => {
  let grip: Grip | undefined;
  const axis = () => AXES[props.direction];
  const range = () => Math.max(0, props.fullLength - props.shownLength);
  const share = () => (range() > 0 ? props.shownLength / props.fullLength : 1);
  const move = (place: number): void => props.onMove(Math.max(0, Math.min(place, range())));
  const step = (event: PointerEvent, distance: number): void => {
    if (event.button === 0) move(props.place + distance);
  };
  const turnPage = (event: PartEvent): void => {
    const thumb = event.currentTarget.firstElementChild;
    if (!thumb || event.target !== event.currentTarget) return;
    const isBefore = event[axis().pointer] < thumb.getBoundingClientRect()[axis().edge];
    step(event, (isBefore ? -1 : 1) * (props.shownLength - STEP));
  };
  const take = (event: PartEvent): void => {
    const thumb = event.currentTarget;
    const trackLength = thumb.parentElement?.getBoundingClientRect()[axis().size] ?? 0;
    const freeLength = trackLength - thumb.getBoundingClientRect()[axis().size];
    if (event.button !== 0 || freeLength <= 0) return;
    thumb.setPointerCapture(event.pointerId);
    grip = { pointerPlace: event[axis().pointer], place: props.place, pixelsPerPixel: range() / freeLength };
  };
  const drag = (event: PointerEvent): void => {
    if (grip) move(grip.place + (event[axis().pointer] - grip.pointerPlace) * grip.pixelsPerPixel);
  };
  const release = (): void => {
    grip = undefined;
  };
  return (
    <div
      class={[styles['bar'], styles[props.direction]]}
      style={{ '--share': share(), '--progress': range() > 0 ? props.place / range() : 0 }}
      data-idle={range() > 0 ? undefined : ''}
      aria-hidden="true"
      onWheel={(event) => props.onTurn(event.deltaY)}
    >
      <span onPointerDown={(event) => step(event, -STEP)} />
      <div onPointerDown={turnPage}>
        <div onPointerDown={take} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} />
      </div>
      <span onPointerDown={(event) => step(event, STEP)} />
    </div>
  );
};
