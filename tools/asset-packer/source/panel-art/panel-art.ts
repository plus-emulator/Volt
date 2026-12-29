import type { SkinIcon } from '../skin-parts.ts';

export interface PanelArt {
  readonly fileName: string;
  readonly bundle: string;
  readonly icons: readonly SkinIcon[];
}
