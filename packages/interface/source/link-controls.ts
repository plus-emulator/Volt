export interface LinkControls {
  readonly canFollow: (link: string) => boolean;
  readonly follow: (link: string) => void;
}
