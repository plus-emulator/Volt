const COLOR_DIGITS = 6;

export const writeHexColor = (color: number): string => `#${color.toString(16).padStart(COLOR_DIGITS, '0')}`;
