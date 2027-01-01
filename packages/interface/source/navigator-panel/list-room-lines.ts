import type { RoomListing, RoomSection } from '@volt/world';
import { IS_TOUCH } from '../is-phone.ts';

export interface RoomLine {
  readonly key: string;
  readonly section: RoomSection;
  readonly isFolded: boolean;
  readonly rooms: readonly RoomListing[] | undefined;
  readonly position: number;
  readonly isLast: boolean;
}

const HAS_FIXED_WIDTH = matchMedia('(width >= 48rem) and (not (pointer: coarse))');
const FIXED_WIDTH = 394;
const SCROLLBAR_WIDTH = IS_TOUCH ? 0 : 17;
const SIDE_PADDING = 11;
const TILE_WIDTH = 122;
const TILE_HEIGHT = 146;
const TILE_COLUMN_GAP = 7;
const TILE_ROW_GAP = 5;
const ROW_HEIGHT = IS_TOUCH ? 44 : 20;
const HEADING_HEIGHT = IS_TOUCH ? 44 : 30;
const HEADING_OVERLAP = 1;
const SECTION_GAP = 5;

export const countTiles = (listWidth: number): number => {
  const lineWidth = HAS_FIXED_WIDTH.matches ? FIXED_WIDTH : listWidth - SCROLLBAR_WIDTH;
  return Math.max(1, Math.floor((lineWidth - SIDE_PADDING + TILE_COLUMN_GAP) / (TILE_WIDTH + TILE_COLUMN_GAP)));
};

const listSectionLines = (section: RoomSection, isFolded: boolean, tileCount: number): readonly RoomLine[] => {
  const { code, hasPictures, rooms } = section;
  const lineLength = hasPictures ? tileCount : 1;
  const lineCount = isFolded ? 0 : Math.ceil(rooms.length / lineLength);
  return [
    { key: code, section, isFolded, rooms: undefined, position: 0, isLast: lineCount === 0 },
    ...Array.from({ length: lineCount }, (_line, position) => {
      const shownRooms = rooms.slice(position * lineLength, (position + 1) * lineLength);
      const isLast = position === lineCount - 1;
      return {
        key: `${code}:${lineLength}:${shownRooms[0]?.id}`,
        section,
        isFolded,
        rooms: shownRooms,
        position,
        isLast,
      };
    }),
  ];
};

export const listRoomLines = (
  sections: readonly RoomSection[],
  foldedCodes: readonly string[],
  tileCount: number,
): readonly RoomLine[] =>
  sections.flatMap((section) => listSectionLines(section, foldedCodes.includes(section.code), tileCount));

const measureRooms = ({ position, section }: RoomLine): number => {
  if (!section.hasPictures) return ROW_HEIGHT;
  return TILE_HEIGHT + (position > 0 ? TILE_ROW_GAP : 0);
};

export const measureRoomLine = (line: RoomLine): number => {
  if (line.isLast) return (line.rooms ? measureRooms(line) : HEADING_HEIGHT) + SECTION_GAP;
  return line.rooms ? measureRooms(line) : HEADING_HEIGHT - HEADING_OVERLAP;
};
