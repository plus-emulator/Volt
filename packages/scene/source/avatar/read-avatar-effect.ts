import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import { type ArtBundle, readSpriteAssets } from '../sprite-asset.ts';
import type { AvatarEffect, EffectAddition, EffectSprite, SpriteShift } from './avatar-effect.ts';
import { type PosedFrame, readPosedFrames } from './posed-frame.ts';
import { readRecolorer } from './read-recolorer.ts';

const GLOWING_INK = 33;
const PERCENT = 100;
const EFFECT_IN_ART_NAME = /fx(\d+)_/;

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

const listArtEffectNumbers = (
  frames: readonly PosedFrame[],
  sprites: readonly EffectSprite[],
): AvatarEffect['artEffectNumbers'] => {
  const partIds = frames.flatMap(({ regions }) =>
    [...regions.values()].flatMap(({ replacedParts }) => [...replacedParts.values()]),
  );
  const artNames = new Set([...partIds, ...sprites.map(({ artName }) => artName)]);
  return new Set([...artNames].flatMap((artName) => EFFECT_IN_ART_NAME.exec(artName)?.slice(1).map(Number) ?? []));
};

export const borrowEffectArt = (effect: AvatarEffect, lenders: readonly AvatarEffect[]): AvatarEffect => ({
  ...effect,
  assets: new Map([...lenders, effect].flatMap(({ assets }) => [...assets])),
});

export const readAvatarEffect = (name: string, bundle: ArtBundle): AvatarEffect | undefined => {
  const [animation] = readObjects(readObject(bundle.description)['animations']);
  if (!animation) return undefined;
  const { adds, avatars, directions, frames, overrides, removes } = animation;
  const sprites = readObjects(animation['sprites']).map(readSprite);
  const additions = readObjects(adds).map(readAddition);
  const regionsByAddition = new Map(additions.map(({ region, type }) => [type, region]));
  const posedFrames = readPosedFrames(frames, regionsByAddition);
  return {
    name,
    additions,
    turn: readNumber(readObjects(directions)[0]?.['offset'], 0),
    sprites,
    artEffectNumbers: listArtEffectNumbers(posedFrames, sprites),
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
