import type { PanelArt } from './panel-art.ts';

const EDGE = { sheet: 'habbo_skin_ubuntu_png', region: [80, 10, 20, 20], slices: [8] } as const;

export const PRICE_BOX_ART: PanelArt = {
  fileName: 'price-box.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { ...EDGE, name: 'price-credits', tint: { color: [0xe4, 0xc5, 0x7d] } },
    { ...EDGE, name: 'price-duckets', tint: { color: [0xab, 0xc6, 0xd7] } },
    { ...EDGE, name: 'price-points', tint: { color: [0x89, 0xd3, 0xc8] } },
    { ...EDGE, name: 'price-mixed' },
  ],
  icons: [],
};
