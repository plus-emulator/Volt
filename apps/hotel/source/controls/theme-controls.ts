import type { Theme, ThemeControls } from '@volt/interface';
import { createSignal } from 'solid-js';
import { keepChoice, readChoice } from '../kept-choices/kept-choice.ts';

const CHOICE_KEY = 'theme';

export const startTheme = (themes: readonly Theme[]): ThemeControls => {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  const wear = (theme: Theme | undefined): void => {
    sheet.remove();
    if (!theme) return;
    sheet.href = theme.stylesheetUrl;
    document.head.append(sheet);
  };
  const keptTitle = readChoice(CHOICE_KEY);
  const keptTheme = themes.find(({ title }) => title === keptTitle);
  const [chosenTheme, setChosenTheme] = createSignal(keptTheme);
  wear(keptTheme);
  return {
    themes,
    chosenTheme,
    chooseTheme: (theme) => {
      setChosenTheme(theme);
      wear(theme);
      keepChoice(CHOICE_KEY, theme?.title ?? '');
    },
  };
};
