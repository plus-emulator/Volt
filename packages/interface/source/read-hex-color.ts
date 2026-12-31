const HEX_COLOR = /^#?([\da-f]{6})$/i;

export const readHexColor = (text: string): number | undefined => {
  const digits = HEX_COLOR.exec(text.trim())?.[1];
  return digits === undefined ? undefined : Number.parseInt(digits, 16);
};
