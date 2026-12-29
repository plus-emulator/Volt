import type { Camera, PrintOrder, Progress, Purse } from '@volt/world';

interface EffectDescription {
  readonly name: string;
  readonly title: string;
  readonly neededLevel: number;
  readonly position: number;
}

export interface ColorEffect extends EffectDescription {
  readonly kind: 'color';
  readonly matrix: readonly number[];
}

export interface OverlayEffect extends EffectDescription {
  readonly kind: 'texture' | 'frame';
  readonly blend: GlobalCompositeOperation;
}

export type PhotoEffect = ColorEffect | OverlayEffect;

export interface Viewfinder {
  readonly pixelSize: () => number;
  readonly open: (frame: Element) => void;
  readonly takeShot: (frame: Element) => void;
  readonly saveRoomPicture: (frame: Element) => void;
}

export interface CameraControls {
  readonly camera: Camera;
  readonly progress: Progress;
  readonly purse: Purse;
  readonly viewfinder: Viewfinder;
  readonly commands: {
    readonly requestPrices: () => void;
    readonly discardShot: (shotId: string) => void;
    readonly orderPrint: (order: PrintOrder) => void;
    readonly buyPoster: (printId: string) => void;
    readonly publish: (printId: string) => void;
  };
  readonly requestAchievements: () => void;
  readonly loadPhotoEffects: () => Promise<readonly PhotoEffect[]>;
  readonly locateImage: (path: string) => string;
}
