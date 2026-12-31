import type { SkinIcon, SkinPart } from '../skin-parts.ts';

export interface PanelArt {
  readonly fileName: string;
  readonly bundle: string;
  readonly scope?: string;
  readonly parts?: readonly SkinPart[];
  readonly icons: readonly SkinIcon[];
}
