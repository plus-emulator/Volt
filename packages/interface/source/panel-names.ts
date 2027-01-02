import { type Accessor, createSignal } from 'solid-js';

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
  | 'guide-tool'
  | 'licenses'
  | 'own-reports'
  | 'own-sanctions'
  | 'progress'
  | 'past-chat'
  | 'earnings'
  | 'favourites-full'
  | 'safety'
  | 'safety-booklet'
  | 'raid-protection'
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

export interface PanelRequests {
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
}

export interface PanelOpening {
  readonly section: string | undefined;
}

export type OpenPanelMap = Pick<ReadonlyMap<PanelName, PanelOpening>, 'get' | 'has' | 'keys'>;

export interface PanelToggles {
  readonly openPanels: OpenPanelMap;
  readonly onToggle: (name: PanelName, section?: string) => void;
}

export interface ToolbarToggles extends PanelToggles {
  readonly onApproach: (name: PanelName) => void;
}

export const createPanelRequests = (): PanelRequests => {
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  return { openPanel: (name, section) => setPanelRequest({ name, section }), panelRequest };
};
