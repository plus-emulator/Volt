import type {
  Craftable,
  FriendLockContent,
  FurnitureContents,
  GateGender,
  MoodLightPreset,
  NoteContent,
  OwnedFurniture,
  VideoScreen,
  WorkbenchContent,
} from '@volt/world';
import type { FigureControls } from './figure-controls.ts';
import type { FurnitureSettings } from './furniture-settings.ts';

export type FurnitureFinder = (className: string) => Pick<OwnedFurniture, 'kind' | 'typeId'> | undefined;

export interface WorkbenchControls {
  readonly openRecipe: (workbench: WorkbenchContent, recipeCode: Craftable['recipeCode']) => void;
  readonly mix: (workbench: WorkbenchContent, ingredientIds: readonly number[]) => void;
  readonly craft: (furnitureId: number, recipeCode: Craftable['recipeCode']) => void;
  readonly craftMixture: (furnitureId: number, ingredientIds: readonly number[]) => void;
}

export interface ContentsControls {
  readonly contents: FurnitureContents;
  readonly settings: FurnitureSettings;
  readonly workbench: WorkbenchControls;
  readonly writeNote: (note: NoteContent) => void;
  readonly removeNote: (furnitureId: number) => void;
  readonly switchMoodLight: () => void;
  readonly changeMoodLight: (preset: MoodLightPreset) => void;
  readonly previewMoodLight: (preset: MoodLightPreset | undefined) => void;
  readonly redeemCredits: (furnitureId: number) => void;
  readonly openGift: (furnitureId: number, senderName: string) => void;
  readonly giveBack: (recipientName: string) => void;
  readonly consumeFurniture: (furnitureId: number) => void;
  readonly isGarmentBox: (furnitureId: number) => boolean;
  readonly loadFigureRules: () => Promise<string>;
  readonly openClub: () => void;
  readonly unpackPet: (furnitureId: number, name: string) => void;
  readonly answerFriendLock: (lock: FriendLockContent, isConfirmed: boolean) => void;
  readonly releaseMysteryBox: () => void;
  readonly videoScreen: VideoScreen;
  readonly chooseVideo: (furnitureId: number, videoId: string) => void;
  readonly skipVideo: (furnitureId: number) => void;
  readonly switchFurniture: (furnitureId: number) => void;
  readonly loadFurnitureFinder: () => Promise<FurnitureFinder>;
  readonly loadColorNumber: (typeId: number) => Promise<number>;
  readonly loadRecolorPalette: (typeId: number) => Promise<readonly string[]>;
  readonly openGateFigure: (furnitureId: number, gender: GateGender) => FigureControls;
}
