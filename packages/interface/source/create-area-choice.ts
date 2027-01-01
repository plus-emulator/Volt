import type { TileArea } from '@volt/world';
import { type Accessor, createEffect, createSignal, onCleanup } from 'solid-js';
import type { AreaTone, RoomPicking } from './room-picking.ts';

interface AreaChoiceOptions {
  readonly picking: RoomPicking;
  readonly tone: AreaTone;
  readonly area: Accessor<TileArea>;
  readonly canChoose: Accessor<boolean>;
  readonly onChoose: (area: TileArea) => void;
}

interface AreaChoice {
  readonly isChoosing: Accessor<boolean>;
  readonly start: () => void;
  readonly clear: () => void;
}

const NO_AREA: TileArea = { x: 0, y: 0, width: 0, length: 0 };

export const createAreaChoice = ({ area, canChoose, onChoose, picking, tone }: AreaChoiceOptions): AreaChoice => {
  const { pickArea, showArea } = picking;
  const [isChoosing, setIsChoosing] = createSignal(false);
  const finish = (chosen: TileArea): void => {
    setIsChoosing(false);
    onChoose(chosen);
  };
  createEffect(canChoose, (isReady) => (isReady ? pickArea(finish, 'shiftDrag') : undefined));
  createEffect(
    () => canChoose() && isChoosing(),
    (isReady) => (isReady ? pickArea(finish, 'drag') : undefined),
  );
  createEffect(() => (canChoose() ? { area: isChoosing() ? undefined : area(), tone } : undefined), showArea);
  onCleanup(() => showArea(undefined));
  return { isChoosing, start: () => setIsChoosing(true), clear: () => finish(NO_AREA) };
};
