import type { BadgeRarity } from '@volt/world';

const GLOW_COLORS: Partial<Readonly<Record<BadgeRarity, string>>> = {
  uncommon: '#b36e07',
  rare: '#85f97f',
  epic: '#66baff',
  mythical: '#c376d6',
  legendary: '#d62f24',
  unique: '#cc9200',
};
const GLOW_MILLISECONDS = 500;
const GLOW_STRENGTHS = [0.51, 0.88, 1, 0.88, 0.51, 0];

export const glowBadge = (picture: Element, rarity: BadgeRarity): void => {
  const color = GLOW_COLORS[rarity];
  if (!color) return;
  const frames = GLOW_STRENGTHS.map((strength) => {
    const shadow = `drop-shadow(0 0 ${2 + 2 * strength}px rgb(from ${color} r g b / ${0.8 * strength}))`;
    return { filter: `${shadow} ${shadow} brightness(${1 + 0.4 * strength})` };
  });
  picture.animate(frames, GLOW_MILLISECONDS);
};
