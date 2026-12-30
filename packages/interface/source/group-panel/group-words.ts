import { createMemo } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';

export type GroupWord = (key: string, fallback: string, values?: Readonly<Record<string, string>>) => string;

export const followGroupWords = (controls: GroupControls): GroupWord => {
  const texts = createMemo(() => controls.loadTexts());
  return (key, fallback, values = {}) =>
    Object.entries(values).reduce(
      (text, [name, value]) => text.replaceAll(`%${name}%`, value),
      texts().get(key) ?? fallback,
    );
};
