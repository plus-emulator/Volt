export interface LinkControls {
  readonly loadReach: () => Promise<(link: string) => boolean>;
  readonly follow: (link: string) => void;
}
