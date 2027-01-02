import type { Accessor } from 'solid-js';
import type { KeptSwitch } from './preference-controls.ts';

interface GlassClarity {
  readonly frost: Accessor<number>;
  readonly change: (frost: number) => void;
}

export interface ThemeSettings {
  readonly darkMode: KeptSwitch | undefined;
  readonly glassClarity: GlassClarity | undefined;
}

export interface ThemeControls {
  readonly themeIds: readonly string[];
  readonly chosenThemeId: Accessor<string>;
  readonly settings: Accessor<ThemeSettings | undefined>;
  readonly hasFailed: Accessor<boolean>;
  readonly loadTitle: (themeId: string) => Promise<string>;
  readonly chooseTheme: (themeId: string) => void;
}
