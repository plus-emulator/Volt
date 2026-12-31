import { type BadgeKit, type BadgePiece, type GroupColor, type GroupDraft, writePieceCode } from '@volt/world';
import { BASE_INDEX, findPiece } from './badge-pieces.ts';
import { findColor } from './group-colors.ts';

type LabColor = readonly [lightness: number, greenToRed: number, blueToYellow: number];

const CHANNELS = /../g;
const MOST_CHANNEL = 255;

const readLight = (channel: string): number => {
  const value = Number.parseInt(channel, 16) / MOST_CHANNEL;
  return value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92;
};

const readSensation = (light: number): number => (light > 0.008856 ? Math.cbrt(light) : 7.787 * light + 16 / 116);

const readLabColor = (hexCode: string): LabColor => {
  const [red = 0, green = 0, blue = 0] = (hexCode.match(CHANNELS) ?? []).map(readLight);
  const long = readSensation((0.4124 * red + 0.3576 * green + 0.1805 * blue) / 0.95047);
  const middle = readSensation(0.2126 * red + 0.7152 * green + 0.0722 * blue);
  const short = readSensation((0.0193 * red + 0.1192 * green + 0.9505 * blue) / 1.08883);
  return [116 * middle - 16, 500 * (long - middle), 200 * (middle - short)];
};

const findNearestId = (colors: readonly GroupColor[], wanted: GroupColor | undefined): number => {
  const [lightness, greenToRed, blueToYellow] = readLabColor(wanted?.hexCode ?? '');
  const distances = colors.map(({ hexCode }) => {
    const color = readLabColor(hexCode);
    return Math.hypot(color[0] - lightness, color[1] - greenToRed, color[2] - blueToYellow);
  });
  return colors[distances.indexOf(Math.min(...distances))]?.id ?? 0;
};

export const matchGroupColors = (
  kit: BadgeKit,
  pieces: readonly BadgePiece[],
): Pick<GroupDraft, 'firstColorId' | 'secondColorId'> => {
  const topPiece = pieces.findLast((piece, index) => writePieceCode(kit, piece, index === BASE_INDEX) !== '');
  const findPartColor = (piece: BadgePiece | undefined) => findColor(kit.partColors, piece?.colorId ?? 0);
  return {
    firstColorId: findNearestId(kit.firstColors, findPartColor(topPiece)),
    secondColorId: findNearestId(kit.secondColors, findPartColor(findPiece(pieces, BASE_INDEX))),
  };
};
