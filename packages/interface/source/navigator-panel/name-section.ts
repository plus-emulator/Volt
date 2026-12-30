import type { useWindowTexts } from '../window-texts.tsx';

const CATEGORY_PREFIX = 'category__';

export const nameSection = (readText: ReturnType<typeof useWindowTexts>, code: string): string => {
  if (code.startsWith(CATEGORY_PREFIX)) return code.slice(CATEGORY_PREFIX.length);
  const key = `navigator.searchcode.title.${code}`;
  const name = readText(key);
  return name === key ? code : name;
};
