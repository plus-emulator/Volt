import type { Accessor } from 'solid-js';

export interface ThemeControls {
  readonly themeIds: readonly string[];
  readonly chosenThemeId: Accessor<string>;
  readonly hasFailed: Accessor<boolean>;
  readonly loadTitle: (themeId: string) => Promise<string>;
  readonly chooseTheme: (themeId: string) => void;
}
