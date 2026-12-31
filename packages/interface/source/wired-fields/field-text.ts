import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';

type FieldKey = WindowTextKey | WiredTextKey;
export type TextValues = Readonly<Record<string, string | number>>;

interface FilledText {
  readonly key: FieldKey;
  readonly values: TextValues;
}

interface OwnWords {
  readonly words: string;
}

export type FieldText = FieldKey | FilledText | OwnWords;

export const filled = (key: FieldKey, values: TextValues): FilledText => ({ key, values });

export const ownWords = (words: string): OwnWords => ({ words });
