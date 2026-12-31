import type { PanelArt } from './panel-art.ts';
import { PANEL_HELP_ICONS } from './panel-help.ts';

const PET_GAUGES = ['happiness', 'experience', 'energy', 'wellbeing'];
const SKILL_LEVELS = [0, 1, 2, 3, 4];
const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const COMPANIONS_ART: PanelArt = {
  fileName: 'companions.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    ...PANEL_HELP_ICONS,
    ...PET_GAUGES.map((gauge) => ({ name: `pet-${gauge}`, sheet: `icon_pet_${gauge}` })),
    ...SKILL_LEVELS.map((level) => ({ name: `skill-level-${level}`, sheet: `pet_skill_level_${level}` })),
    { name: 'scratch', sheet: 'icon_petrespect' },
    { name: 'breeding-backdrop', sheet: 'breed_pets_preview_bg_png' },
    { name: 'rarity-plate', bundle: WINDOW_BUNDLE, sheet: 'rarity_item_rarity_preview_bg' },
    { name: 'clock-cell', bundle: WINDOW_BUNDLE, sheet: 'illumina_light_clock_background_png' },
    { name: 'bot-circuit', bundle: WINDOW_BUNDLE, sheet: 'infostand_bot_info_bg' },
  ],
};
