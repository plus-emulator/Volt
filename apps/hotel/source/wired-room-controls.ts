import type { LabelControls, RankingDraft, WiredRoomControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Labels, WiredRoom } from '@volt/world';
import { createSignal } from 'solid-js';

const createLabelControls = (
  labels: Labels,
  { style, write }: HotelSession['panelCommands']['labels'],
): LabelControls => {
  const [styledId, setStyledId] = createSignal<number>();
  const closeStyle = (): void => {
    setStyledId(undefined);
  };
  labels.subscribe(() => {
    if (!labels.byFurnitureId.has(styledId() ?? 0)) closeStyle();
  });
  return { write, style, styledId, openStyle: (furnitureId) => setStyledId(furnitureId), closeStyle };
};

const createRankingControls = ({ chooseVariable, follow }: HotelSession['rankings']): WiredRoomControls['rankings'] => {
  const [draft, setDraft] = createSignal<RankingDraft>();
  return { chooseVariable, follow, draft, showDraft: (shown) => setDraft(shown) };
};

export const createWiredRoomControls = (
  snapshot: WiredRoom,
  { clicks, panelCommands, rankings }: HotelSession,
  { loadTexts, pictureArtUrl }: Pick<WiredRoomControls, 'loadTexts' | 'pictureArtUrl'>,
): WiredRoomControls => ({
  snapshot,
  loadTexts,
  cinematic: panelCommands.cinematic,
  labels: createLabelControls(snapshot.labels, panelCommands.labels),
  links: panelCommands.links,
  rankings: createRankingControls(rankings),
  screens: panelCommands.screens,
  chooseMenuEntry: clicks.chooseMenuEntry,
  closeMenu: clicks.closeMenu,
  pictureArtUrl,
});
