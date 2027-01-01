import type { PanelArt } from './panel-art.ts';

export const RECYCLER_ART: PanelArt = {
  fileName: 'recycler.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    ...['bronze', 'silver', 'gold', 'diamond', 'ruby', 'pink', 'green', 'grey'].map((color) => ({
      name: `prize-star-${color}`,
      sheet: `star_small_${color}`,
    })),
    { name: 'recycler-machine', sheet: 'recycler_furnimatic_machine' },
    { name: 'recycler-title', sheet: 'recycler_furnimatic_title' },
    { name: 'recycler-container-left', sheet: 'recycler_furnimatic_container_left' },
    { name: 'recycler-container-slice', sheet: 'recycler_furnimatic_container_slice' },
    { name: 'recycler-container-right', sheet: 'recycler_furnimatic_container_right' },
    { name: 'recycler-indicator', sheet: 'recycler_furnimatic_indicator' },
    { name: 'recycler-pointer-arrow', sheet: 'recycler_furnimatic_indicator_pointer_arrow' },
    { name: 'recycler-pointer-base', sheet: 'recycler_furnimatic_indicator_pointer_base' },
    { name: 'recycler-frank', sheet: 'image_frank_dont_know' },
    { name: 'recycler-sad-face', sheet: 'franks_emotions_sad' },
    { name: 'recycler-blush', sheet: 'franks_emotions_blush' },
    { name: 'recycler-heart', sheet: 'franks_emotions_heart' },
    { name: 'recycler-slot', bundle: 'habbo-catalog-com.hab', sheet: 'ctlg_recycler_slot_bg' },
  ],
};
