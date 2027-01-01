export const SIGNATURE = 'VLT1';
export const HEADER_BYTES = 16;
export const HEADER_OFFSETS = { contentLength: 4, descriptionLength: 8, colorCount: 12 };
export const BYTES_PER_COLOR = 4;

export const countIndexBytes = (colorCount: number): 1 | 2 | 4 => {
  if (colorCount <= 2 ** 8) return 1;
  return colorCount <= 2 ** 16 ? 2 : 4;
};
