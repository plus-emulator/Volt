import type { PanelName } from '../panel-names.ts';

const PANELS_OUTSIDE_GROUP: ReadonlySet<PanelName> = new Set([
  'avatars',
  'friends',
  'furniture',
  'navigator',
  'past-chat',
  'catalogue',
  'figure',
  'inventory',
  'settings',
  'snowstorm',
  'warehouse',
]);

export const isInNamedPanels = (name: PanelName): boolean => !PANELS_OUTSIDE_GROUP.has(name);
