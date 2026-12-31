import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface HeightDrag {
  readonly shownHeight: Accessor<number>;
  readonly drag: (height: number) => void;
  readonly release: () => void;
  readonly settle: (height: number) => void;
}

const MILLISECONDS_BETWEEN_CHANGES = 30;
const HEIGHT_DIGITS = 2;

const roundHeight = (height: number): number => Number(height.toFixed(HEIGHT_DIGITS));

export const createHeightDrag = (readHeight: () => number, onChange: (height: number) => void): HeightDrag => {
  let draggedHeight: number | undefined;
  let changedAt = Number.NEGATIVE_INFINITY;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const [shownHeight, showHeight] = createSignal(() => {
    const height = roundHeight(readHeight());
    return draggedHeight ?? height;
  });
  const stopWaiting = (): void => {
    clearTimeout(timer);
    timer = undefined;
  };
  const change = (): void => {
    timer = undefined;
    changedAt = performance.now();
    if (draggedHeight !== undefined) onChange(draggedHeight);
  };
  const settle = (height: number): void => {
    stopWaiting();
    draggedHeight = undefined;
    showHeight(height);
    onChange(height);
  };
  onCleanup(stopWaiting);
  return {
    shownHeight,
    drag: (height) => {
      draggedHeight = height;
      showHeight(height);
      timer ??= setTimeout(change, changedAt + MILLISECONDS_BETWEEN_CHANGES - performance.now());
    },
    release: () => {
      if (draggedHeight !== undefined) settle(draggedHeight);
    },
    settle,
  };
};
