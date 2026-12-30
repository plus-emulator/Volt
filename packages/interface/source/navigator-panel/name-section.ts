import { SECTION_TITLE_TEXT_KEYS } from '../window-text-keys/section-title-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';

const CATEGORY_PREFIX = 'category__';

export const nameSection = (readText: TextReader, code: string): string => {
  if (code.startsWith(CATEGORY_PREFIX)) return code.slice(CATEGORY_PREFIX.length);
  const key = SECTION_TITLE_TEXT_KEYS.find((listed) => listed === `navigator.searchcode.title.${code}`);
  if (!key) return code;
  const name = readText(key);
  return name === key ? code : name;
};
