import type { BadgeRarity } from '@volt/world';

const GLOW_MILLISECONDS = 500;
const GLOW_STRENGTHS = [0.51, 0.88, 1, 0.88, 0.51, 0];

export const glowBadge = (picture: Element, rarity: BadgeRarity): void => {
  if (rarity === 'common') return;
  const frames = GLOW_STRENGTHS.map((strength) => {
    const shadow = `drop-shadow(0 0 ${2 + 2 * strength}px rgb(from var(--glow) r g b / ${0.8 * strength}))`;
    return { filter: `${shadow} ${shadow} brightness(${1 + 0.4 * strength})` };
  });
  picture.animate(frames, GLOW_MILLISECONDS);
};
