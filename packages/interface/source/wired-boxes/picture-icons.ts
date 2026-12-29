import type { Options } from '../wired-fields/plain-fields.tsx';

const PLAIN = [
  'battery',
  'burning',
  'cash',
  'cooldown',
  'droplet',
  'energy',
  'eye',
  'fish',
  'food',
  'freezing',
  'gems',
  'gold',
  'health',
  'honor',
  'magic',
  'mana',
  'poison',
  'repairing',
  'reputation',
  'shield',
  'stamina',
  'star_power',
  'stealth',
  'timeleft',
  'upgrading',
  'wooden_logs',
];
const RANCH = ['aubergine', 'carrot', 'corn', 'egg', 'grape', 'potato', 'pumpkin', 'sapling', 'tomato', 'wheat'];
const CHRISTMAS = [
  'bauble_red',
  'bauble_blue',
  'bauble_green',
  'bauble_gold',
  'bell',
  'candycane',
  'coal',
  'cookie',
  'gingerbreadman',
  'ice_cube',
  'key',
  'list',
  'present_green',
  'present_red',
  'present_blue',
  'present_purple',
  'present_pink',
  'present_orange',
  'present_gold',
  'santahat',
  'snowball',
  'stocking',
  'ticket_red',
  'ticket_blue',
  'ticket_orange',
  'ticket_green',
  'tree',
];

const writeTitle = (icon: string): string => {
  const words = icon.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const ICONS: Options<string> = [
  { value: '', title: 'No icon' },
  ...PLAIN.map((icon) => ({ value: icon, title: writeTitle(icon) })),
  ...RANCH.map((icon) => ({ value: `ranch.${icon}`, title: writeTitle(icon) })),
  ...CHRISTMAS.map((icon) => ({ value: `xmas26.${icon}`, title: `Christmas: ${writeTitle(icon)}` })),
];
