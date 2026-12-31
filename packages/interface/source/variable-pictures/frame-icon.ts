import type { ShownPicture } from '@volt/world';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';
import { hasFreezeStyle } from './paint-number.ts';

const BOSS = 100;
const NUMBERS = new Set([200, 201]);
const BAR_OVERLAP = 5;
const BAR_DROP = 2;
const FREEZE_GAP = 1;
const NUMBER_GAP = 6;
const UNMOVED = { x: 0, y: 0 };
const ICON_SHIFTS: ReadonlyMap<string, { readonly x: number; readonly y: number }> = new Map([
  ['energy', { x: 2, y: 1 }],
  ['food', { x: 2, y: 0 }],
  ['poison', { x: -1, y: 1 }],
  ['health', { x: 2, y: -1 }],
  ['honor', { x: 2, y: 0 }],
  ['reputation', { x: -1, y: 0 }],
  ['cooldown', { x: 0, y: 1 }],
  ['timeleft', { x: 0, y: 1 }],
  ['burning', { x: -1, y: 0 }],
  ['droplet', { x: -1, y: 0 }],
  ['battery', { x: -2, y: 0 }],
  ['repairing', { x: 4, y: -1 }],
  ['stealth', { x: 1, y: 0 }],
  ['gems', { x: 1, y: 1 }],
  ['star_power', { x: 0, y: -1 }],
  ['magic', { x: 0, y: 1 }],
  ['mana', { x: 0, y: 1 }],
  ['misc_skull', { x: 3, y: 0 }],
  ['xmas26.snowman', { x: 0, y: -1 }],
]);

const readSide = ({ picture }: ShownPicture): string => picture.options.get('icon_alignment') ?? 'left';

export const nameIcon = ({ picture }: ShownPicture): string | undefined => {
  const name = picture.options.get('icon');
  return name && `icon_${name.replaceAll('.', '_')}`;
};

const readSpacing = (shown: ShownPicture) => {
  const { options, shape } = shown.picture;
  if (NUMBERS.has(shape)) {
    return { overlap: hasFreezeStyle(shown) ? -FREEZE_GAP : -NUMBER_GAP, drop: 0, shift: UNMOVED };
  }
  const drop = shape === BOSS && readSide(shown) !== 'left' ? 0 : BAR_DROP;
  return { overlap: BAR_OVERLAP, drop, shift: ICON_SHIFTS.get(options.get('icon') ?? '') ?? UNMOVED };
};

export const frameIcon = (content: PaintedContent, { art, shelf, shown }: PictureToPaint): PaintedContent => {
  const icon = art.get(nameIcon(shown) ?? '');
  if (!icon) return content;
  const { layer, stripes } = content;
  const { drop, overlap, shift } = readSpacing(shown);
  const side = readSide(shown);
  const middle = Math.max(layer.height, icon.height);
  const contentX = side === 'right' ? 0 : Math.max(0, icon.width - overlap);
  const contentY = Math.max(0, Math.trunc((middle - layer.height) / 2) + drop);
  const iconY = Math.trunc((middle - icon.height) / 2) + shift.y;
  const iconXs = [
    ...(side === 'right' ? [] : [shift.x]),
    ...(side === 'left' ? [] : [contentX + layer.width - overlap - shift.x]),
  ];
  const left = Math.max(0, -Math.min(contentX, ...iconXs));
  const top = Math.max(0, -Math.min(contentY, iconY));
  const x = contentX + left;
  const y = contentY + top;
  const size = {
    width: Math.max(x + layer.width, ...iconXs.map((iconX) => iconX + left + icon.width)),
    height: Math.max(y + layer.height, iconY + top + icon.height),
  };
  return {
    layer: shelf.repaint('framed', size, (context) => {
      context.drawImage(layer, x, y);
      for (const iconX of iconXs) context.drawImage(icon, iconX + left, iconY + top);
    }),
    stripes: stripes && { ...stripes, x: stripes.x + x, y: stripes.y + y },
  };
};
