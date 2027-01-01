import { findNeighbour, toTileNumber, UNITS_PER_TILE } from './arena.ts';
import type { ArenaDraft, Impact } from './arena-draft.ts';
import { type ArenaBody, type Contestant, type Snowball, THROW_STYLES, type ThrowStyle } from './arena-objects.ts';
import { findAngle, findRotation, normalizeAngle, turnRotation } from './direction.ts';
import { findHeading, HEADING_LENGTH } from './headings.ts';
import { stopContestant } from './move-contestant.ts';
import { divide, findSquareRoot } from './whole-numbers.ts';

const SNOWBALL_RADIUS = 400;
const SHOULDER_HEIGHT = 3000;
const DISTANCE_STEP = 200;
const LONGEST_QUICK_THROW = 42_000;
const LONGEST_SHORT_LOB = 60_000;
const LONGEST_LONG_LOB = 100_000;
const QUICK_THROW_SPEED = 2000;
const QUICK_THROW_SUBTURNS = 10;
const STUNNED_SUBTURNS = 100;
const POINTS_FOR_HIT = 1;
const POINTS_FOR_KNOCKOUT = 5;
const HALF_TURN_STEPS = 4;
const TREE_RADIUS = UNITS_PER_TILE - SNOWBALL_RADIUS - 1;
const RADIUS_PER_PILED_SNOWBALL = 100;
const MACHINE_RADIUS = 1200;
const CONTESTANT_RADIUS = 1600;
const CONTESTANT_HEIGHT = 5000;

const LOBS = {
  shortLob: { longest: LONGEST_SHORT_LOB, subturnsPerUnit: 0.000559, steepness: 25 },
  longLob: { longest: LONGEST_LONG_LOB, subturnsPerUnit: 0.0007072135785007072, steepness: 50 },
} as const;
const QUICK_THROW_STEEPNESS = 10;

interface Throw {
  readonly snowballId: number;
  readonly thrower: Contestant;
  readonly targetX: number;
  readonly targetY: number;
  readonly styleNumber: number;
}

interface BodySize {
  readonly radius: number;
  readonly height: number;
}

const chooseStyle = (distance: number): Exclude<ThrowStyle, 'automatic'> => {
  if (distance <= LONGEST_QUICK_THROW) return 'quick';
  return distance <= LONGEST_SHORT_LOB ? 'shortLob' : 'longLob';
};

const planFlight = (
  style: Exclude<ThrowStyle, 'automatic'>,
  distance: number,
): Pick<Snowball, 'speed' | 'subturnsLeft'> => {
  if (style === 'quick') return { subturnsLeft: QUICK_THROW_SUBTURNS, speed: QUICK_THROW_SPEED };
  const { longest, subturnsPerUnit } = LOBS[style];
  const reach = Math.min(distance, longest);
  const subturnsLeft = Math.trunc(reach * subturnsPerUnit);
  return { subturnsLeft, speed: subturnsLeft === 0 ? 0 : divide(reach, subturnsLeft) };
};

export const createSnowball = ({ snowballId, styleNumber, targetX, targetY, thrower }: Throw): Snowball => {
  const across = divide(targetX - thrower.x, DISTANCE_STEP);
  const down = divide(targetY - thrower.y, DISTANCE_STEP);
  const distance = findSquareRoot(across * across + down * down) * DISTANCE_STEP;
  const wantedStyle = THROW_STYLES[styleNumber] ?? 'automatic';
  const style = wantedStyle === 'automatic' ? chooseStyle(distance) : wantedStyle;
  const flight = planFlight(style, distance);
  return {
    kind: 'snowball',
    id: snowballId,
    x: thrower.x,
    y: thrower.y,
    z: SHOULDER_HEIGHT,
    angle: normalizeAngle(findAngle(across, down)),
    style,
    ...flight,
    halfFlight: divide(flight.subturnsLeft, 2),
    throwerId: thrower.id,
    team: thrower.team,
  };
};

const moveSnowball = (snowball: Snowball): void => {
  const { angle, halfFlight, speed, style } = snowball;
  const heading = findHeading(angle);
  snowball.subturnsLeft -= 1;
  snowball.x += divide(heading.x * speed, HEADING_LENGTH);
  snowball.y += divide(heading.y * speed, HEADING_LENGTH);
  const subturnsFromPeak = snowball.subturnsLeft - halfFlight;
  const isLob = style === 'shortLob' || style === 'longLob';
  const steepness = isLob ? LOBS[style].steepness : QUICK_THROW_STEEPNESS;
  const height = (halfFlight * halfFlight - subturnsFromPeak * subturnsFromPeak) * steepness + SHOULDER_HEIGHT;
  snowball.z = isLob ? height : Math.min(height, SHOULDER_HEIGHT);
};

const canPassThrough = (body: ArenaBody, { throwerId }: Snowball): boolean =>
  body.kind === 'contestant' && (body.id === throwerId || body.activity === 'stunned' || body.activity === 'shielded');

const measureBody = (body: ArenaBody): BodySize => {
  if (body.kind === 'tree') return { radius: TREE_RADIUS, height: body.height };
  if (body.kind === 'machine') return { radius: MACHINE_RADIUS, height: MACHINE_RADIUS };
  if (body.kind === 'contestant') return { radius: CONTESTANT_RADIUS, height: CONTESTANT_HEIGHT };
  const radius = body.snowballCount * RADIUS_PER_PILED_SNOWBALL;
  return { radius, height: radius };
};

const isTouching = (snowball: Snowball, body: ArenaBody): boolean => {
  const { height, radius } = measureBody(body);
  if (canPassThrough(body, snowball) || snowball.z >= height) return false;
  const across = snowball.x - body.x;
  const down = snowball.y - body.y;
  return across * across + down * down < (radius + SNOWBALL_RADIUS) ** 2;
};

const findTouchedBody = (draft: ArenaDraft, snowball: Snowball): ArenaBody | undefined => {
  const { findTile } = draft.arena;
  const tile = findTile(toTileNumber(snowball.x), toTileNumber(snowball.y));
  if (!tile) return undefined;
  const rotation = findRotation(snowball.angle);
  return [tile, ...[0, -1, 1].map((turn) => findNeighbour(findTile, tile, turnRotation(rotation, turn)))]
    .map((nearbyTile) => draft.findOccupant(nearbyTile))
    .find((occupant) => occupant && isTouching(snowball, occupant));
};

const isOnGround = ({ arena }: ArenaDraft, { x, y, z }: Snowball): boolean => {
  const tile = arena.findTile(toTileNumber(x), toTileNumber(y));
  return z < 1 || (tile !== undefined && z < tile.height);
};

const strikeContestant = (draft: ArenaDraft, snowball: Snowball, victim: Contestant): void => {
  if (victim.team === snowball.team) return;
  if (victim.hitPoints === 1) {
    victim.activity = 'stunned';
    victim.activitySubturns = STUNNED_SUBTURNS;
    victim.rotation = turnRotation(findRotation(snowball.angle), HALF_TURN_STEPS);
    stopContestant(victim);
    draft.award(snowball, POINTS_FOR_KNOCKOUT);
  }
  victim.hitPoints -= 1;
  draft.award(snowball, POINTS_FOR_HIT);
};

const strikeBody = (draft: ArenaDraft, snowball: Snowball, body: ArenaBody): void => {
  if (body.kind === 'contestant') strikeContestant(draft, snowball, body);
  if (body.kind !== 'tree') return;
  body.hits += 1;
  if (body.hits >= body.mostHits) draft.vacateUnder(body);
};

const describeTarget = (body: ArenaBody | undefined): Impact['target'] => {
  if (!body) return 'ground';
  return body.kind === 'contestant' ? 'contestant' : 'obstacle';
};

const describeImpact = (snowball: Snowball, touched: ArenaBody | undefined): Impact => {
  const { id, team, throwerId, x, y, z } = snowball;
  const hurt = touched?.kind === 'contestant' && touched.team !== team ? touched : undefined;
  return {
    x,
    y,
    z,
    snowballId: id,
    throwerId,
    target: describeTarget(touched),
    hurtId: hurt?.id,
    isKnockout: hurt?.activity === 'stunned',
  };
};

export const advanceSnowball = (draft: ArenaDraft, snowball: Snowball): void => {
  moveSnowball(snowball);
  const touched = findTouchedBody(draft, snowball);
  if (touched) strikeBody(draft, snowball, touched);
  else if (!isOnGround(draft, snowball)) return;
  draft.impacts.push(describeImpact(snowball, touched));
  draft.dismiss(snowball);
};
