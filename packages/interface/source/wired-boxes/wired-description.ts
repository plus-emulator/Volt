import type { WiredField } from '../wired-panel/wired-form.ts';

export interface WiredDescription {
  readonly title: string;
  readonly fields: readonly WiredField[];
  readonly isImmediate?: boolean;
  readonly hasPicks?: (numbers: readonly number[]) => boolean;
}

export type WiredDescriptions = Readonly<Record<number, WiredDescription>>;

export const describe = (title: string, ...fields: readonly WiredField[]): WiredDescription => ({ title, fields });
