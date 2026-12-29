import type { LinkControls } from './link-controls.ts';

export interface HabboPage {
  readonly title: string;
  readonly markup: string;
}

export interface HabboPageControls {
  readonly loadPage: (path: string) => Promise<HabboPage | undefined>;
  readonly links: LinkControls;
}
