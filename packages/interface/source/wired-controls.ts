import type { Avatar, Groups, Preferences, Wired, WiredBox, WiredEdit, WiredSettings } from '@volt/world';

export interface TraxPack {
  readonly title: string;
  readonly iconUrl: string;
}

export interface WiredControls {
  readonly wired: Wired;
  readonly groups: Groups;
  readonly preferences: Preferences;
  readonly pictureArtUrl: string;
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly openMenu: (place: string) => void;
  readonly announce: (result: WiredEdit) => void;
  readonly showAlert: (title: string, text: string) => void;
  readonly save: (box: WiredBox, settings: WiredSettings) => void;
  readonly refreshVariables: (hash: number) => void;
  readonly applySnapshot: (furnitureId: number) => void;
  readonly shareAddons: (furnitureId: number) => void;
  readonly requestGroups: () => void;
  readonly readOwnAvatar: () => Pick<Avatar, 'carriedItemId' | 'figure'>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
  readonly readServerForms: () => string;
  readonly loadTraxPacks: () => Promise<(pack: number) => TraxPack>;
  readonly playTraxSample: (sampleId: number) => () => void;
  readonly createKey: (furnitureId: number, isReadKey: boolean) => void;
}
