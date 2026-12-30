export const HEIGHT_STEPS = 30;
const FIRST_HUE = 0.6;
const HUE_RANGE = 0.85;

export const colorFloorHeight = (height: number): string => {
  const hue = FIRST_HUE - (height / HEIGHT_STEPS) * HUE_RANGE;
  return `hsl(${Math.round((hue < 0 ? hue + 1 : hue) * 360)} 100% 50%)`;
};
