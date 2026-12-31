export const HEIGHT_STEPS = 30;
const FIRST_HUE = 0.6;
const HUE_RANGE = 0.85;

const findHue = (height: number): number => {
  const hue = FIRST_HUE - (height / HEIGHT_STEPS) * HUE_RANGE;
  return Math.round((hue < 0 ? hue + 1 : hue) * 360);
};

export const colorFloorHeight = (height: number): string => `hsl(${findHue(height)} 100% 50%)`;

export const dullFloorHeight = (height: number): string => `hsl(${findHue(height)} 33% 40%)`;
