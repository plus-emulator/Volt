export interface HabboPage {
  readonly title: string;
  readonly markup: string;
}

export interface HabboPageControls {
  readonly loadPage: (path: string) => Promise<HabboPage | undefined>;
}
