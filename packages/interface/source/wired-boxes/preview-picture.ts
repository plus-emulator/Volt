import type { ShownPicture, VariablePicture } from '@volt/world';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { ICONS } from './picture-icons.ts';
import { COLOR, type PictureKind, SHAPE, SIZE, STYLE } from './picture-styles.ts';

type Options = Readonly<Record<string, string>>;

export interface PreviewValue {
  readonly part: number;
  readonly level: number;
  readonly teamColor: string;
}

const TEAM_COLORS = ['#df291e', '#36b24a', '#3b7de3', '#ffd83d'];
const MOST_LEVELS = 25;
const POINTS_PER_LEVEL = 100;
const SMALLEST_CHANGE = 0.2;
const SAME_LEVEL_CHANCE = 0.25;
const STACKED_HEARTS = 12;
const HEARTS_BY_SIZE: ReadonlyMap<number, number> = new Map([[2, 9]]);
const MOST_HEARTS = 15;
const SIDES = ['left', 'right', 'double'];
const DESIGNS = ['freeze_style', 'shalimar', 'blocky'];
const METALLIC = { metallic: 'true' };

const STATUS_LOOKS: readonly Options[] = [
  { icon: 'energy', color: '#ffd83d' },
  { icon: 'shield', color: '#4aa9f6' },
  { icon: 'magic', color: '#8751d1' },
  { icon: 'food', color: '#ff9f24' },
  { icon: 'stamina', color: '#86d213' },
  { icon: 'poison', color: '#8ddc35' },
  { icon: 'mana', color: '#268fff' },
  { icon: 'health', color: '#7dce35' },
  { icon: 'gold', color: '#ffc83d', ...METALLIC },
  { icon: 'gems', color: '#416bdd', ...METALLIC },
  { icon: 'honor', color: '#fac384' },
  { icon: 'reputation', color: '#ffd83d' },
  { icon: 'cooldown', color: '#b8c3cc' },
  { icon: 'timeleft', color: '#74b9e8' },
  { icon: 'burning', color: '#ff5a1f' },
  { icon: 'freezing', color: '#82cfff' },
  { icon: 'battery' },
  { icon: 'repairing', color: '#c9c5b8', ...METALLIC },
  { icon: 'stealth', color: '#6254a8' },
  { icon: 'upgrading', color: '#6bdc34' },
  { icon: 'star_power', color: '#ffd900', ...METALLIC },
  { icon: 'droplet', color: '#4aabf5' },
  { icon: 'xmas26.tree', color: '#368349' },
  { icon: 'xmas26.snowball', color: '#acdafa' },
];

const BOSS_LOOKS: readonly Options[] = [
  { icon: 'misc_skull', icon_alignment: 'double' },
  {},
  { icon: 'xmas26.snowman', icon_alignment: 'double', color: '#3c5b92', ...METALLIC },
];

const readIcon = (form: WiredForm): string => {
  const wanted = form.settings().text;
  return ICONS.some(({ value }) => value === wanted) ? wanted : '';
};

const readSegments = (form: WiredForm): Options => {
  const segments = form.readNumber(20);
  return segments > 0 ? { segments: String(segments) } : {};
};

const OPTION_READERS: Readonly<Record<PictureKind, (form: WiredForm) => Options>> = {
  health: (form) => ({ ...(form.readNumber(STYLE) === 0 ? { icon: 'misc_heart' } : {}), ...readSegments(form) }),
  progress: readSegments,
  level: (form) => ({ sub_renderer: String(form.readNumber(21)), ...readSegments(form) }),
  status: (form) => ({ ...STATUS_LOOKS[form.readNumber(STYLE)], ...readSegments(form) }),
  boss: (form) => ({ ...BOSS_LOOKS[form.readNumber(STYLE)], ...readSegments(form) }),
  number: (form) => {
    const icon = readIcon(form);
    return {
      design: DESIGNS[form.readNumber(STYLE)] ?? '',
      icon_alignment: SIDES[form.readNumber(21)] ?? '',
      ...(icon ? { icon } : {}),
    };
  },
};

const toWhole = (value: number): bigint => BigInt(Math.round(value));

const readPicture = (form: WiredForm, kind: PictureKind): VariablePicture => ({
  id: 0,
  moment: 'always',
  changeKinds: 0,
  isShownWhenPointedAt: false,
  milliseconds: 0,
  color: form.readNumber(COLOR),
  size: form.readNumber(SIZE),
  shape: form.readNumber(SHAPE),
  lowest: toWhole(form.readLong(10, 11)),
  highest: toWhole(form.readLong(12, 13)),
  options: new Map(Object.entries(OPTION_READERS[kind](form))),
});

const findRange = ({ highest, lowest, shape, size }: VariablePicture, kind: PictureKind, level: number) => {
  if (kind === 'level') return [(level - 1) * POINTS_PER_LEVEL, level * POINTS_PER_LEVEL].map(toWhole);
  if (shape === STACKED_HEARTS) return [0n, toWhole(HEARTS_BY_SIZE.get(size) ?? MOST_HEARTS)];
  return kind !== 'number' && highest > lowest ? [lowest, highest] : [0n, toWhole(POINTS_PER_LEVEL)];
};

export const FIRST_VALUE: PreviewValue = { part: 0.5, level: 1, teamColor: TEAM_COLORS[0] ?? '' };

export const chooseValue = (previous: PreviewValue): PreviewValue => {
  const span = 1 - 2 * SMALLEST_CHANGE;
  const moved = previous.part + SMALLEST_CHANGE + Math.random() * span;
  return {
    part: moved % 1,
    level: Math.random() < SAME_LEVEL_CHANCE ? previous.level : Math.ceil(Math.random() * MOST_LEVELS),
    teamColor: TEAM_COLORS[Math.floor(Math.random() * TEAM_COLORS.length)] ?? '',
  };
};

export const previewPicture = (form: WiredForm, kind: PictureKind, chosen: PreviewValue): ShownPicture => {
  const { level, part, teamColor } = chosen;
  const picture = readPicture(form, kind);
  const range = findRange(picture, kind, level);
  const [lowest = 0n, highest = 0n] = range;
  return {
    name: kind,
    pictureId: 0,
    holder: { kind: 'avatar', id: 0 },
    isFirst: false,
    value: lowest + toWhole(Number(highest - lowest) * part),
    range,
    options: new Map([
      ['current_level', String(level)],
      ['max_level', String(MOST_LEVELS)],
      ['is_maxed', String(level === MOST_LEVELS)],
      ['delegated_color', teamColor],
    ]),
    picture,
    shownUntil: 0,
  };
};
