import {
  type ClientMessage,
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface AnglerMessage {
  readonly player: number;
  readonly phase: AnglerPhase;
  readonly fishId: number;
  readonly grams: number;
}

export type AnglerPhase = 'None' | 'Waiting' | 'Fighting' | 'Caught' | 'Escaped';

export interface BucketMessage {
  readonly rows: readonly BucketRow[];
}

export interface BucketRow {
  readonly fishId: number;
  readonly count: number;
  readonly bestGrams: number;
  readonly caught: number;
}

export interface CastAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly cast: number;
  readonly biteInMs: number;
  readonly strikeMs: number;
  readonly waterX: number;
  readonly waterY: number;
}

export interface CatchView {
  readonly fishId: number;
  readonly grams: number;
  readonly newSpecies: boolean;
  readonly record: boolean;
}

export interface FightView {
  readonly cast: number;
  readonly rarity: Rarity;
  readonly shape: FishShape;
  readonly difficulty: number;
  readonly seed: number;
  readonly fillMs: number;
  readonly escapeMs: number;
  readonly zone: number;
  readonly image: string;
}

export interface FishList {
  readonly fish: readonly FishView[];
}

export type FishPattern = 'Plain' | 'Stripes' | 'Spots' | 'Scales' | 'Glow';

export type FishShape = 'Slim' | 'Round' | 'Long' | 'Eel' | 'Flat';

export interface FishView {
  readonly id: number;
  readonly name: string;
  readonly rarity: Rarity;
  readonly shape: FishShape;
  readonly pattern: FishPattern;
  readonly colors: string;
  readonly image: string;
  readonly minGrams: number;
  readonly maxGrams: number;
  readonly difficulty: number;
  readonly price: Price;
  readonly catchable: boolean;
}

export interface LandAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly catch: CatchView;
}

export interface LandRequest {
  readonly cast: number;
  readonly caught: boolean;
}

export interface Price {
  readonly currency: number;
  readonly amount: number;
}

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export interface SellAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly sold: number;
  readonly paid: readonly Price[];
}

export interface SellRequest {
  readonly fishId: number;
}

export interface SpotMessage {
  readonly near: boolean;
  readonly rodOut: boolean;
}

export interface StrikeAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly fight: FightView;
}

export interface StrikeRequest {
  readonly cast: number;
}

const isAnglerPhase = isOneOf('None', 'Waiting', 'Fighting', 'Caught', 'Escaped');

const isAnglerMessage = isRecordOf<AnglerMessage>({
  player: isNumber,
  phase: isAnglerPhase,
  fishId: isNumber,
  grams: isNumber,
});

const isBucketRow = isRecordOf<BucketRow>({ fishId: isNumber, count: isNumber, bestGrams: isNumber, caught: isNumber });

const isBucketMessage = isRecordOf<BucketMessage>({ rows: isListOf(isBucketRow) });

const isRarity = isOneOf('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary');

const isFishShape = isOneOf('Slim', 'Round', 'Long', 'Eel', 'Flat');

const isFishPattern = isOneOf('Plain', 'Stripes', 'Spots', 'Scales', 'Glow');

const isPrice = isRecordOf<Price>({ currency: isNumber, amount: isNumber });

const isFishView = isRecordOf<FishView>({
  id: isNumber,
  name: isText,
  rarity: isRarity,
  shape: isFishShape,
  pattern: isFishPattern,
  colors: isText,
  image: isText,
  minGrams: isNumber,
  maxGrams: isNumber,
  difficulty: isNumber,
  price: isPrice,
  catchable: isTrueOrFalse,
});

const isFishList = isRecordOf<FishList>({ fish: isListOf(isFishView) });

const isSpotMessage = isRecordOf<SpotMessage>({ near: isTrueOrFalse, rodOut: isTrueOrFalse });

const isCastAnswer = isRecordOf<CastAnswer>({
  ok: isTrueOrFalse,
  error: isText,
  cast: isNumber,
  biteInMs: isNumber,
  strikeMs: isNumber,
  waterX: isNumber,
  waterY: isNumber,
});

const isCatchView = isRecordOf<CatchView>({
  fishId: isNumber,
  grams: isNumber,
  newSpecies: isTrueOrFalse,
  record: isTrueOrFalse,
});

const isLandAnswer = isRecordOf<LandAnswer>({ ok: isTrueOrFalse, error: isText, catch: isCatchView });

const isSellAnswer = isRecordOf<SellAnswer>({
  ok: isTrueOrFalse,
  error: isText,
  sold: isNumber,
  paid: isListOf(isPrice),
});

const isFightView = isRecordOf<FightView>({
  cast: isNumber,
  rarity: isRarity,
  shape: isFishShape,
  difficulty: isNumber,
  seed: isNumber,
  fillMs: isNumber,
  escapeMs: isNumber,
  zone: isNumber,
  image: isText,
});

const isStrikeAnswer = isRecordOf<StrikeAnswer>({ ok: isTrueOrFalse, error: isText, fight: isFightView });

export const anglerMessage: ServerMessage<AnglerMessage> = { name: 'fishing.angler', isContent: isAnglerMessage };

export const bucketMessage: ServerMessage<BucketMessage> = { name: 'fishing.bucket', isContent: isBucketMessage };

export const fishMessage: ServerMessage<FishList> = { name: 'fishing.fish', isContent: isFishList };

export const spotMessage: ServerMessage<SpotMessage> = { name: 'fishing.spot', isContent: isSpotMessage };

export const tellReel = (): ClientMessage => ({ name: 'fishing.reel', content: {} });

export const askCast = (): ServerQuestion<CastAnswer> => ({
  name: 'fishing.cast',
  content: {},
  isAnswer: isCastAnswer,
});

export const askLand = (content: LandRequest): ServerQuestion<LandAnswer> => ({
  name: 'fishing.land',
  content,
  isAnswer: isLandAnswer,
});

export const askSell = (content: SellRequest): ServerQuestion<SellAnswer> => ({
  name: 'fishing.sell',
  content,
  isAnswer: isSellAnswer,
});

export const askStrike = (content: StrikeRequest): ServerQuestion<StrikeAnswer> => ({
  name: 'fishing.strike',
  content,
  isAnswer: isStrikeAnswer,
});
