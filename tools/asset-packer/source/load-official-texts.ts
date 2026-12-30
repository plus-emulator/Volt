import { openImages } from './open-images.ts';
import type { JsonObject } from './read-json.ts';

export const loadOfficialTexts = async (bundlePath: string): Promise<JsonObject> => {
  const findFile = await openImages(bundlePath);
  const lines = findFile('default_localizations').toString().split(/\r?\n/);
  return Object.fromEntries(
    lines.flatMap((line) => {
      const keyEnd = line.indexOf('=');
      return keyEnd > 0 ? [[line.slice(0, keyEnd), line.slice(keyEnd + 1)]] : [];
    }),
  );
};
