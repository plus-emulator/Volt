import type { Portrait } from '@volt/interface';
import type { FigurePortrait } from '@volt/scene';

const HEX_RADIX = 16;
const HEX_LENGTH = 6;

export const paintPortrait = ({ head, shirtTint }: FigurePortrait): Portrait => {
  const { colorIndexes, palette, width } = head.frame.sheet;
  const pixels = Uint32Array.from(colorIndexes, (colorIndex) => palette[colorIndex] ?? 0);
  return {
    face: new ImageData(new Uint8ClampedArray(pixels.buffer), width),
    shirtColor: `#${shirtTint.toString(HEX_RADIX).padStart(HEX_LENGTH, '0')}`,
  };
};
