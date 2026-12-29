import type { Theme, ThemeControls } from '@volt/interface';
import { createSignal } from 'solid-js';

const CHOICE_KEY = 'theme';

const readChoice = (): string | null => {
  try {
    return localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
};

const keepChoice = (theme: Theme | undefined): void => {
  try {
    localStorage.setItem(CHOICE_KEY, theme?.title ?? '');
  } catch (error) {
    reportError(error);
  }
};

export const createThemeControls = (themes: readonly Theme[]): ThemeControls => {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  const wear = (theme: Theme | undefined): void => {
    sheet.remove();
    if (!theme) return;
    sheet.href = theme.stylesheetUrl;
    document.head.append(sheet);
  };
  const keptTitle = readChoice();
  const keptTheme = themes.find(({ title }) => title === keptTitle);
  const [chosenTheme, setChosenTheme] = createSignal(keptTheme);
  wear(keptTheme);
  return {
    themes,
    chosenTheme,
    chooseTheme: (theme) => {
      setChosenTheme(theme);
      wear(theme);
      keepChoice(theme);
    },
  };
};
