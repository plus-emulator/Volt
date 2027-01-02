import { STANDARD_THEME_ID } from '@volt/plugin-api/theme-description';
import type { HotelParts } from '../hotel-files/hotel-parts.ts';

export interface OfferedThemes {
  readonly themeIds: readonly string[];
  readonly firstThemeId: string;
}

export const offerThemes = ({ activeThemeId, hasStandardTheme, themeIds }: HotelParts): OfferedThemes => {
  const hotelThemeIds = new Set([...(activeThemeId ? [activeThemeId] : []), ...themeIds]);
  hotelThemeIds.delete(STANDARD_THEME_ID);
  const isStandardOffered = hasStandardTheme || hotelThemeIds.size === 0;
  const offeredIds = [...(isStandardOffered ? [STANDARD_THEME_ID] : []), ...hotelThemeIds];
  return {
    themeIds: offeredIds,
    firstThemeId: activeThemeId ?? offeredIds[0] ?? STANDARD_THEME_ID,
  };
};
