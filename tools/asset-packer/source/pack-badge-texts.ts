import type { JsonObject } from './read-json.ts';

const ACHIEVEMENT_PREFIX = 'ACH_';

const findText = (texts: JsonObject, field: 'desc' | 'name', code: string): string => {
  const text = texts[`badge_${field}_${code}`] ?? texts[`${code}_badge_${field}`];
  return typeof text === 'string' ? text.replaceAll(/\s+/g, ' ').trim() : '';
};

export const packBadgeTexts = (texts: JsonObject): string => {
  const codes = Object.keys(texts).flatMap((key) => /^badge_name_(.+)$|^(.+)_badge_name$/.exec(key)?.slice(1) ?? []);
  return [...new Set(codes)]
    .filter((code) => code !== undefined)
    .toSorted()
    .map((code) => `${code}\t${findText(texts, 'name', code)}\t${findText(texts, 'desc', code)}`)
    .join('\n');
};

export const keepAchievementTexts = (badgeTexts: string): string =>
  badgeTexts
    .split('\n')
    .filter((line) => line.startsWith(ACHIEVEMENT_PREFIX))
    .join('\n');
