import { FIRST_ROOM_TEXT_KEYS } from '@volt/interface/first-room-text-keys';
import { WINDOW_TEXT_KEYS } from '@volt/interface/window-text-keys';
import { WIRED_TEXT_KEYS } from '@volt/interface/wired-text-keys';
import type { JsonObject } from './read-json.ts';

const writeText = ([key, text]: readonly [key: string, text: unknown]): readonly string[] =>
  typeof text === 'string' ? [`${key}\t${text.replaceAll(/\r?\n|\\r|\\n/g, '<br>')}`] : [];

const packTexts = (texts: JsonObject, keyPattern: RegExp): string =>
  Object.entries(texts)
    .filter(([key]) => keyPattern.test(key))
    .flatMap(writeText)
    .join('\n');

export const packMessageTexts = (texts: JsonObject): string =>
  packTexts(texts, /^(?:notification|room\.error|mysterybox\.error|raid\.protection\.shadow_alert)\./);

export const packNewcomerTexts = (texts: JsonObject): string =>
  packTexts(texts, /^(?:nux|avatar\.widget\.nux)\.|^(?:generic\.proceed|tooltip\.habboclub)$/);

export const packCampaignTexts = (texts: JsonObject): string =>
  packTexts(
    texts,
    /^(?:landing\.view\.(?:community|community_catalog_button|competition|concurrentusers|quest|vote_(?:one|two)_button)\.|(?:roomcompetition|treasure_hunt)\.|quests\.(?:seasonalcalendar\.|\w+\.title$|\w+\.\w+\.chain(?:caption|info)$))/,
  );

const readListedText = (texts: JsonObject, key: string): unknown => {
  const text = texts[key];
  if (typeof text === 'string' || key !== 'inventory.marketplace.trading_lock.info') return text;
  return texts['shop.marketplace.trade.lock'];
};

const packListedTexts = (texts: JsonObject, keys: readonly string[]): string =>
  [...new Set(keys)].flatMap((key) => writeText([key, readListedText(texts, key)])).join('\n');

export const packFirstRoomTexts = (texts: JsonObject): string => packListedTexts(texts, FIRST_ROOM_TEXT_KEYS);

export const packWindowTexts = (texts: JsonObject): string =>
  [packListedTexts(texts, WINDOW_TEXT_KEYS), packTexts(texts, /^widget\.progmenu\.rewardtrack\./)].join('\n');

export const packWiredTexts = (texts: JsonObject): string => packListedTexts(texts, WIRED_TEXT_KEYS);

export const listMissingTexts = (texts: JsonObject): readonly string[] =>
  [...FIRST_ROOM_TEXT_KEYS, ...WINDOW_TEXT_KEYS, ...WIRED_TEXT_KEYS].filter(
    (key) => typeof readListedText(texts, key) !== 'string',
  );

export const packEffectTitles = (texts: JsonObject): string =>
  packTexts(texts, /^fx_\d+$/)
    .split('\n')
    .filter((line) => !line.endsWith('_name'))
    .join('\n');

export const packPosterTitles = (texts: JsonObject): string =>
  packTexts(texts, /^poster_\d+_name$/).replaceAll(/^poster_(\d+)_name/gm, '$1');

export const packPosterDescriptions = (texts: JsonObject): string =>
  packTexts(texts, /^poster_\d+_desc$/).replaceAll(/^poster_(\d+)_desc/gm, '$1');

export const packCarriedItemTitles = (texts: JsonObject): string => packTexts(texts, /^handitem\d+$/);

export const packQuizTexts = (texts: JsonObject): string =>
  packTexts(texts, /^quiz\.\w+\.(?:answer|explanation|question)\.[\d.]+$/);

export const packTargetedOfferTexts = (texts: JsonObject): string =>
  packTexts(texts, /^targeted\.offer\.[\w.]+\.(?:title|desc)$/);

export const packFurnitureClassTitles = (texts: JsonObject): string =>
  packTexts(texts, /^product\.(?:design|environment|type\.plural)\./);

export const packWaitingLines = ({ 'client.starting.revolving': lines }: JsonObject): string =>
  typeof lines === 'string' ? lines.split('/').join('\n') : '';

export const packReportTopics = (texts: JsonObject): string => packTexts(texts, /^help\.cfh\.(?:reason|topic)\./);
