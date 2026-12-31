export const SAMPLES_PER_PACK = 9;
const NUMBERED_PACKS = 72;
const UNKNOWN_COLOR = '#efb100';

const FIRST_SAMPLES: ReadonlyMap<number, number> = new Map([
  [80, 737],
  [81, 746],
]);

export const TRAX_PACKS: readonly number[] = [
  ...FIRST_SAMPLES.keys(),
  ...Array.from({ length: NUMBERED_PACKS }, (_unused, position) => position + 1),
];

const COLORS = [
  '67ccd0 67ccd0 cc9900 66cc99 ff6666 6699cc 444444 bbbbbb ffcc33 ff99ff 880000 555555 996633',
  'cc6633 cccc66 6699ff 666633 cc3333 ff3333 66cc00 6699ff 339933 444444 66ccff 666666 333333',
  'ffcc66 cc33cc ffcc00 ff3300 003366 ffccff 663300 000000 666666 444444 99cc66 ffcc66 eeeeee',
  '444444 99cccc 006633 444444 444444 333333 333333 777777 333366 444444 ff9900 ffcc00 444444',
  'eeeeee 9900ff 666699 333366 ffcc33 ff00ff cc6600 00cccc 00bb00 cc9900 66ccff cccc66 333300',
  '669966 669900 996633 669900 99cc33 eeeeee dd0000 1263c7 67ccd0',
].flatMap((line) => line.split(' '));

export const findPackColor = (pack: number): string => {
  const color = COLORS[TRAX_PACKS.indexOf(pack)];
  return color === undefined ? UNKNOWN_COLOR : `#${color}`;
};

export const findSampleId = (pack: number, sample: number): number =>
  (FIRST_SAMPLES.get(pack) ?? (pack - 1) * SAMPLES_PER_PACK + 1) + sample - 1;
