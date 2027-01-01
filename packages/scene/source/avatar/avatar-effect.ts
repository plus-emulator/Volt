import type { Avatar, Posture } from '@volt/world';
import type { SpriteAsset } from '../sprite-asset.ts';
import type { FigureRecolorer } from './effect-colors.ts';
import type { PosedFrame } from './posed-frame.ts';

const JUMPING_STATUS = 'ridejump';
const STATUS_BY_POSTURE: Readonly<Record<Posture, string>> = { stand: 'std', walk: 'mv', sit: 'sit', lay: 'lay' };

export interface SpriteShift {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface EffectSprite {
  readonly id: string;
  readonly artName: string;
  readonly isGlowing: boolean;
  readonly isGrounded: boolean;
  readonly hasDirections: boolean;
  readonly shifts: ReadonlyMap<number, SpriteShift>;
}

export interface EffectAddition {
  readonly type: string;
  readonly region: string;
  readonly partId: string;
  readonly alpha: number;
}

export interface AvatarEffect {
  readonly name: string;
  readonly turn: number;
  readonly sprites: readonly EffectSprite[];
  readonly additions: readonly EffectAddition[];
  readonly hiddenTypes: ReadonlySet<string>;
  readonly frames: readonly PosedFrame[];
  readonly framesByStatus: ReadonlyMap<string, readonly PosedFrame[]>;
  readonly assets: ReadonlyMap<string, SpriteAsset>;
  readonly artEffectNumbers: ReadonlySet<number>;
  readonly recolor: FigureRecolorer | undefined;
  readonly hasBodyPose: boolean;
}

export const listEffectFrames = (
  effect: AvatarEffect | undefined,
  { isJumping, posture }: Pick<Avatar, 'isJumping' | 'posture'>,
): readonly PosedFrame[] =>
  effect?.framesByStatus.get(isJumping ? JUMPING_STATUS : STATUS_BY_POSTURE[posture]) ?? effect?.frames ?? [];
