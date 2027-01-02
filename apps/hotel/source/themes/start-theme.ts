import type { ThemeControls } from '@volt/interface';
import { STANDARD_THEME_ID } from '@volt/plugin-api/theme-description';
import { createSignal } from 'solid-js';
import type { HotelParts } from '../hotel-files/hotel-parts.ts';
import { keepChoice, readChoice } from '../kept-choices/kept-choice.ts';
import { offerThemes } from './offer-themes.ts';
import { type CodeListener, loadThemeFiles, Wardrobe } from './wardrobe.ts';

export interface StartedTheme {
  readonly controls: ThemeControls;
  readonly followCode: (listener: CodeListener) => void;
}

const CHOICE_KEY = 'theme';
const STANDARD_TITLE = 'Habbo';

const loadTitle = async (themeId: string): Promise<string> => {
  if (themeId === STANDARD_THEME_ID) return STANDARD_TITLE;
  const { loadThemeManifest } = await loadThemeFiles();
  return (await loadThemeManifest(themeId)).name ?? themeId;
};

export const startTheme = (hotelParts: HotelParts): StartedTheme => {
  const { firstThemeId, themeIds } = offerThemes(hotelParts);
  const keptThemeId = readChoice(CHOICE_KEY);
  const startThemeId = themeIds.includes(keptThemeId) ? keptThemeId : firstThemeId;
  const [chosenThemeId, setChosenThemeId] = createSignal(startThemeId);
  const wardrobe = new Wardrobe();
  void wardrobe.wear(startThemeId);
  return {
    controls: {
      themeIds,
      chosenThemeId,
      settings: wardrobe.settings,
      hasFailed: wardrobe.hasFailed,
      loadTitle,
      chooseTheme: (themeId) => {
        setChosenThemeId(themeId);
        keepChoice(CHOICE_KEY, themeId);
        void wardrobe.wear(themeId);
      },
    },
    followCode: (listener) => wardrobe.followCode(listener),
  };
};
