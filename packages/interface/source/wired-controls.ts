import type { Avatar, Groups, Preferences, ServerForm, Wired, WiredBox, WiredNews, WiredSettings } from '@volt/world';

export interface TraxPack {
  readonly title: string;
  readonly iconUrl: string;
}

interface WiredCommands {
  readonly save: (box: WiredBox, settings: WiredSettings) => void;
  readonly close: () => void;
  readonly forgetReply: () => void;
  readonly catchBoxes: (catchBox: ((box: WiredBox) => void) | undefined) => void;
  readonly refreshVariables: (hash: number) => void;
  readonly applySnapshot: (furnitureId: number) => void;
  readonly shareAddons: (furnitureId: number) => void;
  readonly createKey: (furnitureId: number, isReadKey: boolean) => void;
}

export interface WiredControls {
  readonly wired: Wired;
  readonly commands: WiredCommands;
  readonly groups: Groups;
  readonly preferences: Preferences;
  readonly pictureArtUrl: string;
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly openMenu: (place: string) => void;
  readonly announce: (news: WiredNews) => void;
  readonly showAlert: (title: string, text: string) => void;
  readonly requestGroups: () => void;
  readonly readOwnAvatar: () => Pick<Avatar, 'carriedItemId' | 'figure'>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
  readonly readServerForms: () => readonly ServerForm[];
  readonly loadTraxPacks: () => Promise<(pack: number) => TraxPack>;
  readonly playTraxSample: (sampleId: number) => () => void;
}
