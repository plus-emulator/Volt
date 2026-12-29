import type { Wired, WiredBox, WiredSettings } from '@volt/world';

export interface WiredControls {
  readonly wired: Wired;
  readonly save: (box: WiredBox, settings: WiredSettings) => void;
  readonly refreshVariables: (hash: number) => void;
  readonly applySnapshot: (furnitureId: number) => void;
  readonly shareAddons: (furnitureId: number) => void;
  readonly readOwnFigure: () => string;
  readonly readServerForms: () => string;
  readonly createKey: (furnitureId: number, isReadKey: boolean) => void;
}
