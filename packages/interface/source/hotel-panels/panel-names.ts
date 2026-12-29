export type PanelName =
  | 'avatars'
  | 'dragon-adoption'
  | 'navigator'
  | 'camera'
  | 'catalogue'
  | 'inventory'
  | 'figure'
  | 'floor'
  | 'friends'
  | 'furniture'
  | 'groups'
  | 'habbicons'
  | 'progress'
  | 'earnings'
  | 'safety'
  | 'room'
  | 'settings'
  | 'snowstorm'
  | 'warehouse'
  | 'wired';

export interface PanelRequest {
  readonly name: PanelName;
  readonly section: string | undefined;
}

export interface PanelToggles {
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}
