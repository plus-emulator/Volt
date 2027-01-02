import { readBadgeDisplay } from './badge-display.ts';
import type { FloorFurniture } from './furniture.ts';
import { findColorVariant, readColorVariant } from './recolorable.ts';

type VariedFurniture = Pick<FloorFurniture, 'properties' | 'state' | 'texts'>;

const BADGE_DISPLAY_TEXT_COUNT = 4;

export const findVariant = ({ properties, state, texts }: VariedFurniture): string => {
  const shownBadge = texts.length === BADGE_DISPLAY_TEXT_COUNT ? readBadgeDisplay({ texts }).badgeCode : undefined;
  return findColorVariant(properties) ?? shownBadge ?? state;
};

export const readVariant = (variant: string): VariedFurniture => ({
  state: variant,
  properties: readColorVariant(variant),
  texts: ['', variant],
});
