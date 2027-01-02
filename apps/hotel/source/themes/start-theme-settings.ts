import type { KeptSwitch, ThemeSettings } from '@volt/interface';
import type { ThemeManifest } from '@volt/plugin-api/theme-description';
import { createSignal } from 'solid-js';
import { createKeptSwitch } from '../kept-choices/create-kept-switch.ts';
import { keepChoice, readChoice } from '../kept-choices/kept-choice.ts';

const DARK_MODE_KEY = 'dark-mode';
const FROST_KEY = 'glass-frost';
const DARK_MODE_ATTRIBUTE = 'data-dark';
const FROST_PATTERN = /^(?:\d{1,2}|100)$/;
const STANDARD_FROST = 50;
const MOST_FROST = 100;

const startDarkMode = (leaveSignal: AbortSignal): KeptSwitch => {
  const page = document.documentElement;
  const { isOn, turn } = createKeptSwitch(DARK_MODE_KEY);
  page.toggleAttribute(DARK_MODE_ATTRIBUTE, isOn());
  leaveSignal.addEventListener('abort', () => page.removeAttribute(DARK_MODE_ATTRIBUTE), { once: true });
  return {
    isOn,
    turn: (isDark) => {
      turn(isDark);
      page.toggleAttribute(DARK_MODE_ATTRIBUTE, isDark);
    },
  };
};

const readFrost = (): number => {
  const keptFrost = readChoice(FROST_KEY);
  return FROST_PATTERN.test(keptFrost) ? Number(keptFrost) : STANDARD_FROST;
};

const startGlassClarity = (leaveSignal: AbortSignal): ThemeSettings['glassClarity'] => {
  const { style } = document.documentElement;
  const [frost, setFrost] = createSignal(readFrost());
  const show = (shownFrost: number): void => style.setProperty('--glass-frost', String(shownFrost / MOST_FROST));
  show(readFrost());
  leaveSignal.addEventListener('abort', () => style.removeProperty('--glass-frost'), { once: true });
  return {
    frost,
    change: (wantedFrost) => {
      setFrost(wantedFrost);
      show(wantedFrost);
      keepChoice(FROST_KEY, String(wantedFrost));
    },
  };
};

export const startThemeSettings = (
  { hasDarkMode, hasGlassClarity }: ThemeManifest,
  leaveSignal: AbortSignal,
): ThemeSettings => ({
  darkMode: hasDarkMode ? startDarkMode(leaveSignal) : undefined,
  glassClarity: hasGlassClarity ? startGlassClarity(leaveSignal) : undefined,
});
