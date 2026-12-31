import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';
import { PANEL_HELP_ICONS } from './panel-help.ts';

const PET_GAUGES = ['happiness', 'experience', 'energy', 'wellbeing'];
const SKILL_LEVELS = [0, 1, 2, 3, 4];
const ROOM_BUNDLE = 'habbo-room-ui-com.hab';
const SWITCH_SHEET = 'illumina_light_switch_png';

const PET_PICTURES = [
  ...PET_GAUGES.map((gauge) => ({ name: `pet-${gauge}`, sheet: `icon_pet_${gauge}` })),
  ...SKILL_LEVELS.map((level) => ({ name: `skill-level-${level}`, sheet: `pet_skill_level_${level}` })),
  { name: 'scratch', sheet: 'icon_petrespect' },
  { name: 'breeding-backdrop', sheet: 'breed_pets_preview_bg_png' },
];

export const COMPANIONS_ART: PanelArt = {
  fileName: 'companions.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: cutThickButtons('save-button', [0x3f, 0x9f, 0x3f]),
  icons: [
    ...PANEL_HELP_ICONS,
    ...PET_PICTURES.map((picture) => ({ ...picture, bundle: ROOM_BUNDLE })),
    { name: 'rarity-plate', sheet: 'rarity_item_rarity_preview_bg' },
    { name: 'clock-cell', sheet: 'illumina_light_clock_background_png' },
    { name: 'bot-circuit', sheet: 'infostand_bot_info_bg' },
    { name: 'bot-switch-on', sheet: SWITCH_SHEET, region: [0, 0, 38, 21] },
    { name: 'bot-switch-off', sheet: SWITCH_SHEET, region: [0, 22, 38, 21] },
  ],
};
