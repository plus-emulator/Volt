export type PanelName =
  | 'navigator'
  | 'camera'
  | 'catalogue'
  | 'inventory'
  | 'figure'
  | 'floor'
  | 'friends'
  | 'groups'
  | 'habbicons'
  | 'progress'
  | 'earnings'
  | 'actions'
  | 'safety'
  | 'room'
  | 'settings'
  | 'warehouse';

export interface PanelRequest {
  readonly name: PanelName;
}

export interface PanelToggles {
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}
