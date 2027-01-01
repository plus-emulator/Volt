import type { ShownPicture, VariablePicture } from '@volt/world';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { ICONS } from './picture-icons.ts';
import { COLOR, ICON_SIDE, type PictureKind, SEGMENTS, SHAPE, SIZE, STYLE, SUB_SHAPE } from './picture-styles.ts';

type Options = Readonly<Record<string, string>>;

export interface PreviewValue {
  readonly value: number;
  readonly part: number;
  readonly level: number;
  readonly teamColor: string;
}

export interface PreviewedPicture {
  readonly kind: PictureKind;
  readonly picture: VariablePicture;
}

type Span = readonly [lowest: number, highest: number];

const TEAM_COLORS = ['#df291e', '#36b24a', '#3b7de3', '#ffd83d'];
const MOST_LEVELS = 25;
const POINTS_PER_LEVEL = 100;
const SMALLEST_CHANGE = 0.2;
const SAME_LEVEL_CHANCE = 0.25;
const NEXT_LEVEL_CHANCE = 0.4;
const STACKED_HEARTS = 12;
const HEARTS_BY_SIZE: ReadonlyMap<number, number> = new Map([[2, 9]]);
const MOST_HEARTS = 15;
const SIDES = ['left', 'right', 'double'];
const DESIGNS = ['freeze_style', 'shalimar', 'blocky'];
const LOWEST = 11;
const HIGHEST = 13;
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
  const segments = form.readNumber(SEGMENTS);
  return segments > 0 ? { segments: String(segments) } : {};
};

const OPTION_READERS: Readonly<Record<PictureKind, (form: WiredForm) => Options>> = {
  health: (form) => ({ ...(form.readNumber(STYLE) === 0 ? { icon: 'misc_heart' } : {}), ...readSegments(form) }),
  progress: readSegments,
  level: (form) => ({ sub_renderer: String(form.readNumber(SUB_SHAPE)), ...readSegments(form) }),
  status: (form) => ({ ...STATUS_LOOKS[form.readNumber(STYLE)], ...readSegments(form) }),
  boss: (form) => ({ ...BOSS_LOOKS[form.readNumber(STYLE)], ...readSegments(form) }),
  number: (form) => {
    const icon = readIcon(form);
    return {
      design: DESIGNS[form.readNumber(STYLE)] ?? '',
      icon_alignment: SIDES[form.readNumber(ICON_SIDE)] ?? '',
      ...(icon ? { icon } : {}),
    };
  },
};

const readSpan = (form: WiredForm, kind: PictureKind): Span => {
  if (kind === 'level') return [0, POINTS_PER_LEVEL];
  const lowest = form.readNumber(LOWEST);
  const highest = form.readNumber(HIGHEST);
  if (highest > lowest) return [lowest, highest];
  return kind === 'number' ? [0, POINTS_PER_LEVEL] : [lowest, Math.max(POINTS_PER_LEVEL, lowest + 1)];
};

const readPicture = (form: WiredForm, kind: PictureKind, [lowest, highest]: Span): VariablePicture => ({
  id: 0,
  moment: 'always',
  changeKinds: 0,
  isShownWhenPointedAt: false,
  milliseconds: 0,
  color: form.readNumber(COLOR),
  size: form.readNumber(SIZE),
  shape: form.readNumber(SHAPE),
  lowest: BigInt(lowest),
  highest: BigInt(highest),
  options: new Map(Object.entries(OPTION_READERS[kind](form))),
});

export const readPreviewed = (form: WiredForm, kind: PictureKind): PreviewedPicture => ({
  kind,
  picture: readPicture(form, kind, readSpan(form, kind)),
});

const findSpan = ({ kind, picture }: PreviewedPicture, level: number): Span => {
  const lowest = Number(picture.lowest);
  const highest = Number(picture.highest);
  if (kind === 'level') {
    const start = (level - 1) * POINTS_PER_LEVEL;
    return [start, level === MOST_LEVELS ? start : start + POINTS_PER_LEVEL];
  }
  if (picture.shape !== STACKED_HEARTS) return [lowest, highest];
  return [0, Math.min(HEARTS_BY_SIZE.get(picture.size) ?? MOST_HEARTS, highest - lowest)];
};

export const FIRST_VALUE: PreviewValue = { value: 50, part: 0.5, level: 1, teamColor: TEAM_COLORS[0] ?? '' };

const pickBelow = (count: number): number => Math.floor(Math.random() * count);

const choosePart = (previous: number): number => {
  const below = Math.max(0, previous - SMALLEST_CHANGE);
  const above = Math.min(1, previous + SMALLEST_CHANGE);
  const picked = Math.random() * (below + 1 - above);
  return picked < below ? picked : picked - below + above;
};

const chooseLevel = (level: number): number => {
  const chance = Math.random();
  if (chance < SAME_LEVEL_CHANCE && level < MOST_LEVELS) return level;
  if (chance >= SAME_LEVEL_CHANCE + NEXT_LEVEL_CHANCE) return 1 + pickBelow(MOST_LEVELS);
  const isRising = level < MOST_LEVELS && (level === 1 || pickBelow(2) === 0);
  return isRising ? level + 1 : level - 1;
};

export const chooseValue = (previewed: PreviewedPicture, previous: PreviewValue): PreviewValue => {
  const level = previewed.kind === 'level' ? chooseLevel(previous.level) : previous.level;
  const part = choosePart(previous.part);
  const [lowest, highest] = findSpan(previewed, level);
  return {
    value: lowest + Math.round(part * (highest - lowest)),
    part,
    level,
    teamColor: TEAM_COLORS[pickBelow(TEAM_COLORS.length)] ?? '',
  };
};

export const previewPicture = (
  previewed: PreviewedPicture,
  { level, teamColor, value }: PreviewValue,
): ShownPicture => ({
  name: previewed.kind,
  pictureId: 0,
  holder: { kind: 'avatar', id: 0 },
  isFirst: false,
  value: BigInt(value),
  range: findSpan(previewed, level).map(BigInt),
  options: new Map([
    ['current_level', String(level)],
    ['max_level', String(MOST_LEVELS)],
    ['is_maxed', String(level === MOST_LEVELS)],
    ['delegated_color', teamColor],
  ]),
  picture: previewed.picture,
  shownUntil: 0,
});
