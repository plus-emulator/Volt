export const HEIGHT_STEPS = 30;
const FIRST_HUE = 0.6;
const HUE_RANGE = 0.85;
const FULL_TURN = 360;

const listColors = (saturation: number, lightness: number): readonly string[] =>
  Array.from({ length: HEIGHT_STEPS }, (_color, height) => {
    const hue = FIRST_HUE - (height / HEIGHT_STEPS) * HUE_RANGE;
    return `hsl(${(hue < 0 ? hue + 1 : hue) * FULL_TURN} ${saturation}% ${lightness}%)`;
  });

export const HEIGHT_COLORS = listColors(100, 50);
export const DULL_HEIGHT_COLORS = listColors(33, 40);
