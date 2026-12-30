export type PanelName =
  | 'avatars'
  | 'dragon-adoption'
  | 'navigator'
  | 'calendar'
  | 'camera'
  | 'catalogue'
  | 'club'
  | 'effects'
  | 'inventory'
  | 'figure'
  | 'floor'
  | 'friends'
  | 'furniture'
  | 'groups'
  | 'habbicons'
  | 'habbo-page'
  | 'licenses'
  | 'progress'
  | 'progress-window'
  | 'past-chat'
  | 'earnings'
  | 'safety'
  | 'room'
  | 'room-picture'
  | 'settings'
  | 'share-room'
  | 'snowstorm'
  | 'warehouse'
  | 'wired';

export interface PanelRequest {
  readonly name: PanelName;
  readonly section: string | undefined;
}

export interface PanelOpening {
  readonly section: string | undefined;
}

export type OpenPanelMap = ReadonlyMap<PanelName, PanelOpening>;

export interface PanelToggles {
  readonly openPanels: OpenPanelMap;
  readonly onToggle: (name: PanelName, section?: string) => void;
}
