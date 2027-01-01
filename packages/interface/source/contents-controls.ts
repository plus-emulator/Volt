import type {
  Craftable,
  FriendLockContent,
  FurnitureContents,
  GateGender,
  MoodLightPreset,
  MysteryKeys,
  NoteContent,
  OpenedGiftContent,
  OwnedFurniture,
  SkipDirection,
  VideoScreen,
  WorkbenchContent,
} from '@volt/world';
import type { Accessor } from 'solid-js';
import type { FigureControls } from './figure-controls.ts';
import type { FurnitureSettings } from './furniture-settings.ts';
import type { OpenedFurniture } from './opened-furniture.ts';

export type FurnitureFinder = (className: string) => Pick<OwnedFurniture, 'kind' | 'typeId'> | undefined;

export interface WorkbenchControls {
  readonly openRecipe: (workbench: WorkbenchContent, recipeCode: Craftable['recipeCode']) => void;
  readonly mix: (workbench: WorkbenchContent, ingredientIds: readonly number[]) => void;
  readonly craft: (furnitureId: number, recipeCode: Craftable['recipeCode']) => void;
  readonly craftMixture: (furnitureId: number, ingredientIds: readonly number[]) => void;
}

interface ContentsCommands {
  readonly closeGroup: () => void;
  readonly writeNote: (note: NoteContent) => void;
  readonly removeNote: (furnitureId: number) => void;
  readonly switchMoodLight: () => void;
  readonly changeMoodLight: (preset: MoodLightPreset) => void;
  readonly redeemCredits: (furnitureId: number) => void;
  readonly unpackPet: (furnitureId: number, name: string) => void;
  readonly answerFriendLock: (lock: FriendLockContent, isConfirmed: boolean) => void;
  readonly releaseMysteryBox: () => void;
  readonly chooseVideo: (furnitureId: number, videoId: string) => void;
  readonly skipVideo: (furnitureId: number, direction: SkipDirection) => void;
}

export interface ContentsControls {
  readonly contents: FurnitureContents;
  readonly commands: ContentsCommands;
  readonly opened: Accessor<OpenedFurniture | undefined>;
  readonly close: () => void;
  readonly settings: FurnitureSettings;
  readonly workbench: WorkbenchControls;
  readonly previewMoodLight: (preset: MoodLightPreset | undefined) => void;
  readonly openGift: (
    furnitureId: number,
    wrapping: Partial<Pick<OpenedGiftContent, 'recyclerBoxTypeId' | 'senderFigure' | 'senderName'>>,
  ) => void;
  readonly takeOpenedGift: (furnitureId: number) => boolean;
  readonly giveBack: (recipientName: string) => void;
  readonly consumeFurniture: (furnitureId: number) => void;
  readonly loadFigureRules: () => Promise<string>;
  readonly loadDressedFigure: (typeId: number) => Promise<string>;
  readonly readMysteryKeys: () => MysteryKeys;
  readonly locateImage: (path: string) => string;
  readonly videoScreen: VideoScreen;
  readonly switchFurniture: (furnitureId: number) => void;
  readonly loadFurnitureFinder: () => Promise<FurnitureFinder>;
  readonly loadColorNumber: (typeId: number) => Promise<number>;
  readonly loadRecolorPalette: (typeId: number) => Promise<readonly string[]>;
  readonly openGateFigure: (furnitureId: number, gender: GateGender, onSaved: () => void) => FigureControls;
}
