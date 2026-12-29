import type { FurnitureContents, MoodLightPreset, NoteContent } from '@volt/world';

export interface ContentsControls {
  readonly contents: FurnitureContents;
  readonly writeNote: (note: NoteContent) => void;
  readonly removeNote: (furnitureId: number) => void;
  readonly switchMoodLight: () => void;
  readonly changeMoodLight: (preset: MoodLightPreset) => void;
  readonly previewMoodLight: (preset: MoodLightPreset | undefined) => void;
  readonly redeemCredits: (furnitureId: number) => void;
  readonly openGift: (furnitureId: number) => void;
}
