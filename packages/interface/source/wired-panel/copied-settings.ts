import type { WiredBox, WiredSettings } from '@volt/world';
import { createSignal } from 'solid-js';

type BoxType = Pick<WiredBox, 'category' | 'code'>;

const nameType = ({ category, code }: BoxType): string => `${category}-${code}`;

const [copied, setCopied] = createSignal<ReadonlyMap<string, WiredSettings>>(new Map());

export const isSameType = (first: BoxType, second: BoxType): boolean => nameType(first) === nameType(second);

export const copySettings = (box: BoxType, settings: WiredSettings): void => {
  setCopied((known) => new Map(known).set(nameType(box), settings));
};

export const findCopiedSettings = (box: BoxType): WiredSettings | undefined => copied().get(nameType(box));
