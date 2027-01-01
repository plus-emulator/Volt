import { existsSync } from 'node:fs';
import { openImages } from './open-images.ts';
import type { JsonObject } from './read-json.ts';

const readTexts = (content: string): JsonObject =>
  Object.fromEntries(
    content.split(/\r?\n/).flatMap((line) => {
      const keyEnd = line.indexOf('=');
      return keyEnd > 0 ? [[line.slice(0, keyEnd), line.slice(keyEnd + 1)]] : [];
    }),
  );

export const loadOfficialTexts = async (bundlePath: string): Promise<JsonObject> => {
  if (!existsSync(bundlePath)) throw new Error(`${bundlePath} does not exist`);
  try {
    const findFile = await openImages(bundlePath);
    return readTexts(findFile('default_localizations').toString());
  } catch (error) {
    console.warn(`The official texts are left out, because ${bundlePath} could not be read: ${String(error)}`);
    return {};
  }
};
