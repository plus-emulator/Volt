import { WINDOW_TEXT_KEYS } from '@volt/interface/window-text-keys';
import type { JsonObject } from './read-json.ts';

const writeText = ([key, text]: readonly [key: string, text: unknown]): readonly string[] =>
  typeof text === 'string' ? [`${key}\t${text.replaceAll(/\r?\n|\\r|\\n/g, '<br>')}`] : [];

const packTexts = (texts: JsonObject, keyPattern: RegExp): string =>
  Object.entries(texts)
    .filter(([key]) => keyPattern.test(key))
    .flatMap(writeText)
    .join('\n');

export const packMessageTexts = (texts: JsonObject): string =>
  packTexts(texts, /^(?:notification|room\.error|mysterybox\.error)\./);

export const packWindowTexts = (texts: JsonObject): string =>
  WINDOW_TEXT_KEYS.flatMap((key) => writeText([key, texts[key]])).join('\n');

export const listMissingWindowTexts = (texts: JsonObject): readonly string[] =>
  WINDOW_TEXT_KEYS.filter((key) => typeof texts[key] !== 'string');

export const packEffectTitles = (texts: JsonObject): string =>
  packTexts(texts, /^fx_\d+$/)
    .split('\n')
    .filter((line) => !line.endsWith('_name'))
    .join('\n');

export const packPosterTitles = (texts: JsonObject): string =>
  packTexts(texts, /^poster_\d+_name$/).replaceAll(/^poster_(\d+)_name/gm, '$1');

export const packCarriedItemTitles = (texts: JsonObject): string => packTexts(texts, /^handitem\d+$/);

export const packQuizTexts = (texts: JsonObject): string =>
  packTexts(texts, /^quiz\.\w+\.(?:answer|explanation|question)\.[\d.]+$/);

export const packFurnitureClassTitles = (texts: JsonObject): string =>
  packTexts(texts, /^product\.(?:design|environment|type\.plural)\./);

export const packWaitingLines = ({ 'client.starting.revolving': lines }: JsonObject): string =>
  typeof lines === 'string' ? lines.split('/').join('\n') : '';

export const packChatDisclaimer = ({ 'mod.chatdisclaimer': text }: JsonObject): string =>
  typeof text === 'string' ? text : '';

export const packReportTopics = (texts: JsonObject): string => packTexts(texts, /^help\.cfh\.(?:reason|topic)\./);
