import type { Avatar } from '@volt/world';
import type { ActionName } from './body-pose.ts';
import type { FigureArt } from './figure-art.ts';

const SILHOUETTE_ACTIONS: ReadonlySet<ActionName> = new Set([
  'stand',
  'walk',
  'sit',
  'lay',
  'wave',
  'sign',
  'carryItem',
  'useItem',
  'kiss',
]);

export const isSilhouette = (art: FigureArt | undefined, { isBlocked }: Avatar): boolean =>
  art === undefined || isBlocked;

export const keepSilhouetteActions = (
  actions: ReadonlySet<ActionName>,
  art: FigureArt | undefined,
  avatar: Avatar,
): ReadonlySet<ActionName> => (isSilhouette(art, avatar) ? actions.intersection(SILHOUETTE_ACTIONS) : actions);
