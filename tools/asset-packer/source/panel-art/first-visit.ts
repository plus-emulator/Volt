import type { SkinIcon, SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const LOGO_BUNDLE = 'habbo-friend-bar-com.hab';
const CLOUDS = [1, 2, 3, 4];
const CLOUD_SIZES = [1, 2, 3, 4];

const listFriendBarIcons = (sheets: Readonly<Record<string, string>>): readonly SkinIcon[] =>
  Object.entries(sheets).map(([name, sheet]) => ({ name: `first-visit-${name}`, sheet, bundle: LOGO_BUNDLE }));

const describeReadyButton = (name: string, sheet: string): SkinPart => ({
  name: `ready-button${name}`,
  sheet,
  region: [0, 0, 24, 24],
  slices: [10, 10, 10, 8],
});

export const FIRST_VISIT_ART: PanelArt = {
  fileName: 'first-visit.css',
  bundle: 'habbo-loader-ui.hab',
  parts: [
    describeReadyButton('', 'button_skin_green_ui_png'),
    describeReadyButton('-hovered', 'button_skin_green_rollover_png'),
    describeReadyButton('-pressed', 'button_skin_green_pressed_png'),
    describeReadyButton('-disabled', 'button_skin_green_inactive_png'),
    { name: 'name-field', sheet: 'input_field_hitch_png', region: [0, 0, 330, 31], slices: [8] },
    { name: 'name-field-refused', sheet: 'input_error_hitch_hc_png', region: [0, 0, 330, 31], slices: [8] },
    { name: 'tip-box', sheet: 'block_dark_base_png', region: [0, 0, 20, 20], slices: [5] },
  ],
  icons: [
    { name: 'style-cell', sheet: 'button_grid_png' },
    { name: 'style-cell-hovered', sheet: 'button_grid_over_png' },
    { name: 'style-cell-worn', sheet: 'button_grid_selected_inactive_png' },
    { name: 'style-cell-latest', sheet: 'button_grid_selected_active_png' },
    { name: 'style-color', sheet: 'color_chip_round_default_png' },
    { name: 'style-color-hovered', sheet: 'color_chip_round_press_png' },
    { name: 'style-color-chosen', sheet: 'color_chip_round_selected_png' },
    { name: 'style-dice', sheet: 'rnd_button_png' },
    ...listFriendBarIcons({
      logo: 'logo_new_png',
      weave: 'hitchTile_png',
      glow: 'avatar_glow_png',
      halo: 'avatar_halo_png',
      'name-free': 'icon_name_ok_png',
      'name-refused': 'icon_name_alert_png',
      chosen: 'icon_yes_png',
      'gender-M': 'button_boy_active_png',
      'gender-M-off': 'button_boy_png',
      'gender-F': 'button_girl_active_png',
      'gender-F-off': 'button_girl_png',
    }),
    ...CLOUDS.flatMap((cloud) =>
      CLOUD_SIZES.map((size) => ({
        name: `cloud-${cloud}-${size}`,
        sheet: `c${cloud}_${size}_png`,
        bundle: LOGO_BUNDLE,
      })),
    ),
  ],
};
