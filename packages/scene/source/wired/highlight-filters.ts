import type { HighlightLook } from '../sprite.ts';

type Channels = readonly [red: number, green: number, blue: number];

export interface ColorFilter {
  readonly kind: 'color';
  readonly factors: Channels;
  readonly added: Channels;
  readonly opacity: number;
}

export interface RimFilter {
  readonly kind: 'rim';
  readonly color: Channels;
  readonly outerWeight: number;
  readonly strength: number;
}

export type HighlightFilter = ColorFilter | RimFilter;

const changeColor = (factors: Channels, added: Channels, opacity = 1): ColorFilter => ({
  kind: 'color',
  factors,
  added,
  opacity,
});

const POINTED_COLOR: Channels = [39, 152, 117];
const PALE = changeColor([0.25, 0.25, 0.25], [115.5, 141, 141]);
const WHITE_RIM: RimFilter = { kind: 'rim', color: [255, 255, 255], outerWeight: 1, strength: 3 };
const CYAN_RIM: RimFilter = { kind: 'rim', color: [187, 247, 250], outerWeight: 0.5, strength: 4 };

const FILTERS: Readonly<Record<HighlightLook, readonly HighlightFilter[]>> = {
  picked: [PALE, WHITE_RIM],
  opened: [changeColor([0.9, 1, 1], [0, 40, 80], 0.8)],
  firstPicks: [PALE, WHITE_RIM, changeColor([1.13, 1.13, 1], [35, 35, 0])],
  secondPicks: [PALE, WHITE_RIM, changeColor([1, 1, 1.15], [0, 0, 40])],
  marked: [changeColor([0.9, 1, 1], [0, 40, 80], 0.85), CYAN_RIM],
  chosen: [changeColor([0.92, 0.92, 0.92], [80, 80, 80], 0.92)],
  pointed: [changeColor([1, 1, 1], POINTED_COLOR)],
  pointedPlayer: [changeColor([1, 1, 1], POINTED_COLOR, 0.8)],
};
const LOOKS: readonly HighlightLook[] = [
  'picked',
  'firstPicks',
  'secondPicks',
  'opened',
  'marked',
  'chosen',
  'pointed',
  'pointedPlayer',
];

export const nameLooks = (looks: ReadonlySet<HighlightLook>): string =>
  LOOKS.filter((look) => looks.has(look)).join(' ');

export const listFilters = (looks: ReadonlySet<HighlightLook>): readonly HighlightFilter[] => [
  ...new Set(LOOKS.filter((look) => looks.has(look)).flatMap((look) => FILTERS[look])),
];
