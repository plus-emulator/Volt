import type { SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const PLAIN_SHEET = 'habbo_blue_skin_png';
const COMMAND_REGIONS = {
  '': [32, 50, 11, 24],
  '-hovered': [44, 50, 12, 24],
  '-pressed': [57, 50, 11, 24],
  '-off': [69, 50, 11, 24],
} as const;
const BROWSE_REGIONS = { '': [89, 0, 9, 22], '-hovered': [89, 46, 9, 22], '-pressed': [109, 0, 9, 22] } as const;

const PROFILE_PARTS: readonly SkinPart[] = [
  ...Object.entries(COMMAND_REGIONS).map(
    ([state, region]): SkinPart => ({ name: `profile-command${state}`, sheet: PLAIN_SHEET, region, slices: [5] }),
  ),
  ...Object.entries(BROWSE_REGIONS).map(
    ([state, region]): SkinPart => ({ name: `profile-browse${state}`, sheet: PLAIN_SHEET, region, slices: [3] }),
  ),
  {
    name: 'profile-group',
    sheet: PLAIN_SHEET,
    region: [0, 29, 18, 18],
    slices: [6],
    tint: { color: [0xcc, 0xcc, 0xcc], rows: Number.POSITIVE_INFINITY },
  },
];

export const PROFILE_ART: PanelArt = {
  fileName: 'profile.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: PROFILE_PARTS,
  icons: [
    { name: 'profile-rooms', sheet: 'extended_profile_rooms' },
    { name: 'profile-badges', sheet: 'badge_rarity_badges_emblem' },
    { name: 'profile-level', sheet: 'extended_profile_icon_level' },
    { name: 'profile-favourite', sheet: 'extended_profile_make_favourite' },
    { name: 'profile-favourite-chosen', sheet: 'extended_profile_clear_favourite' },
    { name: 'profile-block', sheet: 'extended_profile_block_icon' },
    { name: 'profile-blocked', sheet: 'extended_profile_frank_stop' },
    {
      name: 'profile-friend',
      sheet: 'habbo_icons_png',
      region: [65, 0, 16, 13],
      tint: { color: [0x3c, 0xe6, 0x00], rows: Number.POSITIVE_INFINITY },
    },
  ],
};
