import type { PanelArt } from './panel-art.ts';

const FRAME_PIECES = [
  'top-left',
  'top-middle',
  'top-right',
  'middle-left',
  'middle-right',
  'bottom-left',
  'bottom-middle',
  'bottom-right',
] as const;

export const SPECTATOR_ART: PanelArt = {
  fileName: 'spectator.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: FRAME_PIECES.map((piece) => ({
    name: `spectator-${piece}`,
    sheet: `spec_${piece.replace('-', '_')}_png`,
  })),
};
