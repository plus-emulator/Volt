import { type JsonObject, readObjects } from './read-json.ts';

const MOST_COLORS = 2;
const CLUB_MARK = 'c';
const SOLD_MARK = 's';
const STARTER_MARK = 'f';
const REQUIREMENTS = { M0: 'mandatory_m_0', M1: 'mandatory_m_1', F0: 'mandatory_f_0', F1: 'mandatory_f_1' };

const countColors = ({ colorable, parts }: JsonObject): number =>
  colorable === true
    ? Math.min(MOST_COLORS, Math.max(0, ...readObjects(parts).map(({ colorindex }) => Number(colorindex))))
    : 0;

const compareGarments = (first: JsonObject, second: JsonObject): number =>
  Number(first['sellable']) - Number(second['sellable']) ||
  Number(second['club']) - Number(first['club']) ||
  Number(second['id']) - Number(first['id']);

const compareColors = (first: JsonObject, second: JsonObject): number =>
  Number(first['club']) - Number(second['club']) || Number(first['index']) - Number(second['index']);

const packGarment = (garment: JsonObject, starterPlace: number): string => {
  const { club, gender, id, sellable } = garment;
  const clubMark = Number(club) > 0 ? CLUB_MARK : '';
  const soldMark = sellable === true ? SOLD_MARK : '';
  const starterMark = starterPlace < 0 ? '' : `${STARTER_MARK}${starterPlace}`;
  const marks = `${clubMark}${soldMark}${starterMark}`;
  return `${String(id)}.${String(gender)}.${countColors(garment)}${marks}`;
};

const packColor = ({ club, hexCode, id }: JsonObject): string =>
  `${String(id)}.${String(hexCode).toLowerCase()}${Number(club) > 0 ? `.${CLUB_MARK}` : ''}`;

const packGarmentType = (garmentType: JsonObject): string => {
  const requirements = Object.entries(REQUIREMENTS).filter(([, name]) => garmentType[name] === true);
  const garments = readObjects(garmentType['sets']).filter(({ selectable }) => selectable === true);
  const starters = garments.filter(({ preselectable }) => preselectable === true);
  return [
    garmentType['type'],
    garmentType['paletteId'],
    requirements.map(([code]) => code).join(','),
    ...garments.toSorted(compareGarments).map((garment) => packGarment(garment, starters.indexOf(garment))),
  ].join(' ');
};

const packPalette = ({ colors, id }: JsonObject): string => {
  const selectableColors = readObjects(colors).filter(({ selectable }) => selectable === true);
  return [id, ...selectableColors.toSorted(compareColors).map(packColor)].join(' ');
};

export const packFigureRules = ({ palettes, setTypes }: JsonObject): string =>
  `${readObjects(setTypes).map(packGarmentType).join('\n')}\n\n${readObjects(palettes).map(packPalette).join('\n')}`;
