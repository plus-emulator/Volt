import type { Avatar, Posture } from '@volt/world';
import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

import { type FigureRecolorer, readRecolorer } from './effect-colors.ts';
import { type PosedFrame, readPosedFrames } from './posed-frame.ts';

const GLOWING_INK = 33;
const PERCENT = 100;
const JUMPING_STATUS = 'ridejump';
const STATUS_BY_POSTURE: Readonly<Record<Posture, string>> = { stand: 'std', walk: 'mv', sit: 'sit', lay: 'lay' };

interface SpriteShift {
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

interface EffectAddition {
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
  readonly recolor: FigureRecolorer | undefined;
  readonly hasBodyPose: boolean;
}

const readShift = ({ dx, dy, dz }: JsonObject): SpriteShift => ({
  x: readNumber(dx, 0),
  y: readNumber(dy, 0),
  z: readNumber(dz, 0),
});

const readSprite = ({ directionList, directions, id, ink, member, staticY }: JsonObject): EffectSprite => ({
  id: readText(id, ''),
  artName: readText(member, ''),
  isGlowing: ink === GLOWING_INK,
  isGrounded: staticY === 1,
  hasDirections: directions === 1,
  shifts: new Map(readObjects(directionList).map((entry) => [readNumber(entry['id'], 0), readShift(entry)])),
});

const readOpacity = (blend: unknown): number => {
  const opacity = Number.parseFloat(readText(blend, '1'));
  return opacity > 1 ? opacity / PERCENT : opacity;
};

const readAddition = ({ align, base, blend, id }: JsonObject): EffectAddition => ({
  type: readText(id, ''),
  region: readText(align, ''),
  partId: readText(base, '1'),
  alpha: readOpacity(blend),
});

export const readAvatarEffect = (name: string, bundle: ArtBundle): AvatarEffect | undefined => {
  const [animation] = readObjects(readObject(bundle.description)['animations']);
  if (!animation) return undefined;
  const { adds, avatars, directions, frames, overrides, removes, sprites } = animation;
  const additions = readObjects(adds).map(readAddition);
  const regionsByAddition = new Map(additions.map(({ region, type }) => [type, region]));
  const posedFrames = readPosedFrames(frames, regionsByAddition);
  return {
    name,
    additions,
    turn: readNumber(readObjects(directions)[0]?.['offset'], 0),
    sprites: readObjects(sprites).map(readSprite),
    hiddenTypes: new Set(readObjects(removes).map(({ id }) => readText(id, ''))),
    frames: posedFrames,
    hasBodyPose: posedFrames.some(({ regions }) => regions.size > 0),
    framesByStatus: new Map(
      readObjects(overrides).map((entry) => [
        readText(entry['override'], ''),
        readPosedFrames(entry['frames'], regionsByAddition),
      ]),
    ),
    assets: readSpriteAssets(bundle),
    recolor: readRecolorer(readObjects(avatars)[0]),
  };
};

export const listEffectFrames = (
  effect: AvatarEffect | undefined,
  { isJumping, posture }: Pick<Avatar, 'isJumping' | 'posture'>,
): readonly PosedFrame[] =>
  effect?.framesByStatus.get(isJumping ? JUMPING_STATUS : STATUS_BY_POSTURE[posture]) ?? effect?.frames ?? [];
