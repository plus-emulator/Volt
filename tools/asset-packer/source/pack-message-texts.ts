import type { JsonObject } from './read-json.ts';

const packTexts = (texts: JsonObject, keyPattern: RegExp): string =>
  Object.entries(texts)
    .filter(([key, text]) => keyPattern.test(key) && typeof text === 'string')
    .map(([key, text]) => `${key}\t${String(text).replaceAll(/\r?\n|\\r|\\n/g, '<br>')}`)
    .join('\n');

export const packMessageTexts = (texts: JsonObject): string =>
  packTexts(texts, /^(?:notification|room\.error|mysterybox\.error)\./);

export const packWindowTexts = (texts: JsonObject): string =>
  packTexts(
    texts,
    /^(?:friendlist|messenger|infostand|extendedprofile|extended\.profile|widget\.memenu|avatar\.widget|navigator|campaign\.calendar|trading\.mode)\.|^generic\.(?:alert\.title|back|cancel|close|level|ok|search)$|^room\.error\.kicked$|^roomad\.event\.expiration_time$|^inventory\.badges$|^help\.tutorial\.button\.changename$|^badge\.(?:owner_count$|rarity\.)|^friendlytime\.\w+\.ago$|^widget\.avatar\.|^widgets\.chatinput\.say$|^open\.floor\.plan\.editor$|^tooltip\.navigator\.room\.info\.|^create\.room\.report$|^guide\.help\.request\.emergency\.|^inventory\.trading\.openfail\.\d$|^group\.(?:buyfurni|create|created|createroom|delete|edit|hcrequired|join|leave|linktobase|manage|membercount|members|memberscandecorate|membershippending|pendingmembercount|requestmembership|showforum|window|youareadmin|youaremember|youareowner)(?:\.|$)|^groups\.(?:create|details|home_room|invitation|invite_friends|list|loading|navigation|next|previous|search|settings|title)(?:\.|$)/,
  );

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

export const packReportTopics = (texts: JsonObject): string => packTexts(texts, /^help\.cfh\.(?:reason|topic)\./);
