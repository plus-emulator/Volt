import type { Camera, PrintOrder } from '@volt/world';
import type { Point } from './panel/point.ts';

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

export interface RoomCopy {
  readonly drawAgain: () => void;
  readonly measureAgain: () => void;
  readonly stop: () => void;
}

export interface Viewfinder {
  readonly pixelSize: () => number;
  readonly open: (picture: HTMLCanvasElement, findOffset: () => Point) => RoomCopy;
  readonly takeShot: (frame: Element, position: number) => void;
  readonly saveRoomPicture: (frame: Element) => void;
}

export interface CameraControls {
  readonly camera: Camera;
  readonly viewfinder: Viewfinder;
  readonly commands: {
    readonly discardShot: (shotId: string) => void;
    readonly orderPrint: (order: PrintOrder) => void;
    readonly buyPoster: (printId: string) => void;
    readonly publish: (printId: string) => void;
  };
  readonly loadPhotoEffects: () => Promise<readonly PhotoEffect[]>;
}
