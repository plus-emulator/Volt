import type { JsonObject } from './read-json.ts';

export const packMessageTexts = (texts: JsonObject): string =>
  Object.entries(texts)
    .filter(([key, text]) => /^(?:notification|room\.error|mysterybox\.error)\./.test(key) && typeof text === 'string')
    .map(([key, text]) => `${key}\t${String(text).replaceAll(/\r?\n|\\r|\\n/g, '<br>')}`)
    .join('\n');
