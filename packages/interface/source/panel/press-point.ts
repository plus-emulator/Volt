import { createSignal } from 'solid-js';
import { isSamePoint, type Point } from './point.ts';

const [pressPoint, setPressPoint] = createSignal<Point | undefined>(undefined, { equals: isSamePoint });

export { pressPoint };

export const notePress = ({ clientX, clientY, detail }: MouseEvent): void => {
  const isPointer = detail > 0;
  setPressPoint(isPointer ? { x: clientX, y: clientY } : undefined);
};

export const forgetPress = (): void => {
  setPressPoint(undefined);
};
