import type { PanelArt } from './panel-art.ts';

const ICON_SHEET = 'habbo_icons_png';

export const REWARD_PICTURES_ART: PanelArt = {
  fileName: 'reward-pictures.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'reward-credits', sheet: ICON_SHEET, region: [138, 16, 22, 22] },
    { name: 'reward-duckets', sheet: ICON_SHEET, region: [160, 16, 22, 22] },
    { name: 'reward-diamonds', sheet: ICON_SHEET, region: [283, 18, 19, 19] },
    { name: 'reward-stars', sheet: ICON_SHEET, region: [360, 16, 22, 22] },
    { name: 'reward-snowflakes', sheet: ICON_SHEET, region: [57, 16, 21, 20] },
    { name: 'reward-letters', sheet: ICON_SHEET, region: [631, 37, 17, 15] },
    { name: 'reward-popsicles', sheet: ICON_SHEET, region: [419, 41, 11, 19] },
    { name: 'reward-unknown', sheet: 'collectables_icon_curator_stamp_small' },
  ],
};
