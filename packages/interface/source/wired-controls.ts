import type { HotelTextTable } from './replaced-texts.ts';
import type { Avatar, ServerForm, Wired, WiredBox, WiredNews, WiredSettings } from '@volt/world';

export interface TraxPack {
  readonly title: string;
  readonly iconUrl: string;
}

interface WiredCommands {
  readonly checkVariables: () => void;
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
  readonly pictureArtUrl: string;
  readonly loadTexts: () => Promise<HotelTextTable>;
  readonly openMenu: (place: string) => void;
  readonly announce: (news: WiredNews) => void;
  readonly showAlert: (title: string, text: string) => void;
  readonly readOwnAvatar: () => Pick<Avatar, 'carriedItemId' | 'figure'>;
  readonly readServerForms: () => readonly ServerForm[];
  readonly loadTraxPacks: () => Promise<(pack: number) => TraxPack>;
  readonly playTraxSample: (sampleId: number) => () => void;
}
