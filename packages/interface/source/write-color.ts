const COLOR_DIGITS = 6;

export const writeColorCode = (color: number): string => color.toString(16).padStart(COLOR_DIGITS, '0');

export const writeHexColor = (color: number): string => `#${writeColorCode(color)}`;
