import type { FieldText } from '../wired-fields/field-text.ts';
import { furnitureRow, playerRow, type SourceRow } from '../wired-panel/source-rows.ts';
import { TARGET_HOLDERS } from './shared-choices.ts';
import type { BoxLook } from './wired-description.ts';

export const targetRow = (
  title: FieldText,
  holderAt: number,
  [furniture, player]: readonly [furniture: number, player: number],
): SourceRow => ({ title, holderAt, furniture, player, holders: TARGET_HOLDERS });

export const LINK_ENDS = furnitureRow(0, 'wiredfurni.params.link.endpoints');
export const BOTS = playerRow(0, 'wiredfurni.params.sources.users.title.bots');
export const VIEWERS = playerRow(0, 'wiredfurni.params.cinematic.viewers');
export const WALKERS = [
  furnitureRow(0, 'wiredfurni.params.sources.furni.title.mv.1'),
  playerRow(0, 'wiredfurni.params.sources.furni.title.mv_user2'),
] as const;

const openSources = (...sources: readonly SourceRow[]) =>
  ({ sources, hasOpenSources: true, hasPicksInSources: true }) as const satisfies BoxLook;

export const OPEN_SCREENS = openSources(furnitureRow(0, 'wiredfurni.params.sources.furni.title.wired_ui'));
export const watchedTarget = (title: FieldText, holderAt: number) =>
  openSources(targetRow(title, holderAt, [0, 1]), VIEWERS);
