import type { BadgeDescriber } from '@volt/interface';
import type { Badges } from '@volt/world';
import { loadText } from './load-text.ts';

const ROMAN_NUMERALS: readonly (readonly [string, number])[] = [
  ['L', 50],
  ['XL', 40],
  ['X', 10],
  ['IX', 9],
  ['V', 5],
  ['IV', 4],
  ['I', 1],
];

const writeRoman = (level: number): string => {
  let rest = level;
  let numeral = '';
  for (const [sign, value] of ROMAN_NUMERALS) {
    numeral += sign.repeat(Math.trunc(rest / value));
    rest %= value;
  }
  return numeral;
};

export const loadBadgeDescriber = async (url: string, badges: Badges): Promise<BadgeDescriber> => {
  const lines = (await loadText(url)).split('\n');
  const textsByCode = new Map(lines.map((line) => [line.slice(0, line.indexOf('\t')), line]));
  return (code) => {
    const [level = ''] = /\d*$/.exec(code) ?? [];
    const line = textsByCode.get(code) ?? textsByCode.get(code.slice(0, code.length - level.length)) ?? '';
    const [, title = '', text = ''] = line
      .replaceAll('%roman%', writeRoman(Number(level)))
      .replaceAll('%limit%', String(badges.findRequirement(code)))
      .split('\t');
    return { title: title || code, text };
  };
};
