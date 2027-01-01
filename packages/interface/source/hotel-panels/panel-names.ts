export const PROGRESS_NAMES = [
  'achievements',
  'quests',
  'daily-tasks',
  'reward-tracks',
  'talents',
  'badge-ranking',
] as const;

export type ProgressName = (typeof PROGRESS_NAMES)[number];

export type PanelName =
  | ProgressName
  | 'avatars'
  | 'dragon-adoption'
  | 'navigator'
  | 'calendar'
  | 'camera'
  | 'donation'
  | 'catalogue'
  | 'change-name'
  | 'create-room'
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
  | 'habbo-way'
  | 'licenses'
  | 'own-reports'
  | 'progress'
  | 'past-chat'
  | 'earnings'
  | 'favourites-full'
  | 'safety'
  | 'safety-booklet'
  | 'room'
  | 'room-picture'
  | 'settings'
  | 'share-room'
  | 'snowstorm'
  | 'video-screen'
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

export interface ToolbarToggles extends PanelToggles {
  readonly onApproach: (name: PanelName) => void;
}
