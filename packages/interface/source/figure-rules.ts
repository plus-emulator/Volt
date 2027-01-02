const CLUB_MARK = 'c';
const SOLD_MARK = 's';
const STARTER_PLACE = /f(\d+)/;

export interface Garment {
  readonly id: number;
  readonly gender: string;
  readonly colorCount: number;
  readonly isClubOnly: boolean;
  readonly isSold: boolean;
  readonly starterPlace: number | undefined;
}

export interface FigureColor {
  readonly id: number;
  readonly hexCode: string;
  readonly isClubOnly: boolean;
}

interface GarmentType {
  readonly garments: readonly Garment[];
  readonly colors: readonly FigureColor[];
  readonly requirements: readonly string[];
}

export type FigureRules = ReadonlyMap<string, GarmentType>;

const readGarment = (entry: string): Garment => {
  const [id, gender = '', details = ''] = entry.split('.');
  const starterPlace = STARTER_PLACE.exec(details)?.[1];
  return {
    id: Number(id),
    gender,
    colorCount: Number.parseInt(details, 10),
    isClubOnly: details.includes(CLUB_MARK),
    isSold: details.includes(SOLD_MARK),
    starterPlace: starterPlace === undefined ? undefined : Number(starterPlace),
  };
};

const readColor = (entry: string): FigureColor => {
  const [id, hexCode = '', mark] = entry.split('.');
  return { id: Number(id), hexCode: `#${hexCode}`, isClubOnly: mark === CLUB_MARK };
};

const readPalette = (line: string): readonly [string, readonly FigureColor[]] => {
  const [paletteId = '', ...colors] = line.split(' ');
  return [paletteId, colors.map(readColor)];
};

export const readFigureRules = (text: string): FigureRules => {
  const [garmentTypes = '', palettes = ''] = text.split('\n\n');
  const colorsByPalette = new Map(palettes.split('\n').map(readPalette));
  return new Map(
    garmentTypes.split('\n').map((line) => {
      const [type = '', paletteId = '', requirements = '', ...garments] = line.split(' ');
      const colors = colorsByPalette.get(paletteId) ?? [];
      return [type, { garments: garments.map(readGarment), colors, requirements: requirements.split(',') }];
    }),
  );
};
