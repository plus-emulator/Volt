import { Cinematic } from './cinematic.ts';
import { Clicks } from './clicks.ts';
import { Disguises } from './disguises.ts';
import { Labels } from './labels.ts';
import { Rankings } from './rankings.ts';
import type { Room } from './room.ts';
import { VariablePictures } from './variable-pictures.ts';
import { VariableRemoval } from './variable-removal.ts';
import { WiredLinks } from './wired-links.ts';
import { WiredScreens } from './wired-screens.ts';

export * from './cinematic.ts';
export * from './cinematic-parts.ts';
export * from './clicks.ts';
export * from './disguises.ts';
export * from './labels.ts';
export * from './rankings.ts';
export * from './variable-pictures.ts';
export * from './variable-removal.ts';
export * from './wired-links.ts';
export * from './wired-reward.ts';
export * from './wired-screens.ts';

export interface WiredRoom {
  readonly cinematic: Cinematic;
  readonly clicks: Clicks;
  readonly disguises: Disguises;
  readonly labels: Labels;
  readonly links: WiredLinks;
  readonly pictures: VariablePictures;
  readonly rankings: Rankings;
  readonly removal: VariableRemoval;
  readonly screens: WiredScreens;
}

export const createWiredRoom = (room: Room): WiredRoom => ({
  cinematic: new Cinematic(room),
  clicks: new Clicks(room),
  disguises: new Disguises(room),
  labels: new Labels(room),
  links: new WiredLinks(room),
  pictures: new VariablePictures(room),
  rankings: new Rankings(room),
  removal: new VariableRemoval(room),
  screens: new WiredScreens(room),
});
