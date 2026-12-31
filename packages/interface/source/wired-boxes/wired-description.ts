import type { HolderRow, SourceRow } from '../wired-panel/source-rows.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';

export type BoxLink = 'snapshot' | 'log' | 'variable';

export interface BoxLook {
  readonly sources?: readonly SourceRow[];
  readonly hasOpenSources?: boolean;
  readonly hasPicksInSources?: boolean;
  readonly isImmediate?: boolean;
  readonly hasPicks?: (numbers: readonly number[]) => boolean;
  readonly width?: number;
  readonly link?: BoxLink;
  readonly holder?: HolderRow;
}

export interface WiredDescription extends BoxLook {
  readonly fields: readonly WiredField[];
}

export type WiredDescriptions = Readonly<Record<number, WiredDescription>>;

export const describe = (...fields: readonly WiredField[]): WiredDescription => ({ fields });

export const describeWith = (look: BoxLook, ...fields: readonly WiredField[]): WiredDescription => ({
  ...look,
  fields,
});
