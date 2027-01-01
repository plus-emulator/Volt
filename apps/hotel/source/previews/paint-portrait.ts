import type { Portrait } from '@volt/interface';
import type { FigurePortrait } from '@volt/scene';
import { paintImage } from '../room-view/paint-image.ts';

const HEX_RADIX = 16;
const HEX_LENGTH = 6;

export const paintPortrait = ({ head, shirtTint }: FigurePortrait): Portrait => ({
  face: paintImage(head),
  shirtColor: `#${shirtTint.toString(HEX_RADIX).padStart(HEX_LENGTH, '0')}`,
});
