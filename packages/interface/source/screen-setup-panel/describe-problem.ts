import { WIRED_SCREEN_TEXT_KEYS } from '../window-text-keys/wired-screen-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';

export const describeProblem = (readText: TextReader, problem: number): string => {
  const problemKey = WIRED_SCREEN_TEXT_KEYS.find((key) => key === `wired.ui.error.${problem}`);
  return problemKey ? readText(problemKey) : 'The hotel refused these settings.';
};
