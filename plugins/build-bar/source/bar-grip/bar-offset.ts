import { isNumber, isRecordOf, type PluginStorage } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';

interface Offset {
  readonly x: number;
  readonly y: number;
}

export interface BarOffset {
  readonly offset: Accessor<Offset>;
  readonly isHigh: () => boolean;
  readonly move: (x: number, y: number) => void;
  readonly keep: () => void;
  readonly forget: () => void;
}

const HOME: Offset = { x: 0, y: 0 };
const HIGH_SHARE = 0.4;
const STORAGE_KEY = 'offset';
const isOffset = isRecordOf<Offset>({ x: isNumber, y: isNumber });

export const createBarOffset = (storage: PluginStorage): BarOffset => {
  const [offset, setOffset] = createSignal(storage.read(STORAGE_KEY, isOffset) ?? HOME);
  return {
    offset,
    isHigh: () => -offset().y > window.innerHeight * HIGH_SHARE,
    move: (x, y) => {
      setOffset((start) => ({ x: start.x + x, y: start.y + y }));
    },
    keep: () => {
      storage.write(STORAGE_KEY, offset());
    },
    forget: () => {
      setOffset(HOME);
      storage.forget(STORAGE_KEY);
    },
  };
};
