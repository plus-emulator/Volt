import type { FloorPlanDraft } from '@volt/world';

export interface FloorPreview {
  readonly show: (draft: FloorPlanDraft) => void;
  readonly close: () => void;
}

export type FloorPreviewOpener = (container: Element) => Promise<FloorPreview>;
