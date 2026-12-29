import type { Accessor } from 'solid-js';

export interface Theme {
  readonly title: string;
  readonly stylesheetUrl: string;
}

export interface ThemeControls {
  readonly themes: readonly Theme[];
  readonly chosenTheme: Accessor<Theme | undefined>;
  readonly chooseTheme: (theme: Theme | undefined) => void;
}
