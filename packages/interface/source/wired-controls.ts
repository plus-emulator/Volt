import type { Groups, Preferences, Wired, WiredBox, WiredEdit, WiredSettings } from '@volt/world';

export interface WiredControls {
  readonly wired: Wired;
  readonly groups: Groups;
  readonly preferences: Preferences;
  readonly pictureArtUrl: string;
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly openMenu: (place: string) => void;
  readonly announce: (result: WiredEdit) => void;
  readonly save: (box: WiredBox, settings: WiredSettings) => void;
  readonly refreshVariables: (hash: number) => void;
  readonly applySnapshot: (furnitureId: number) => void;
  readonly shareAddons: (furnitureId: number) => void;
  readonly requestGroups: () => void;
  readonly readOwnFigure: () => string;
  readonly readServerForms: () => string;
  readonly createKey: (furnitureId: number, isReadKey: boolean) => void;
}
