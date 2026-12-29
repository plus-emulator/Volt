import type { ChosenFigure } from './chosen-figure.ts';
import type { Tailor } from './tailor.ts';

const RARE_CHANCE = 0.15;
const CHANCES: Readonly<Record<string, number>> = { hr: 0.95, ch: 1, sh: 0.95, ha: 0.25, ea: 0.2, cc: 0.25 };
const COLOR_POSITIONS = [0, 1];

const pickRandom = <Entry>(entries: readonly Entry[]): Entry | undefined =>
  entries[Math.floor(Math.random() * entries.length)];

export const randomizeFigure = (tailor: Tailor, gender: string): ChosenFigure => {
  let figure: ChosenFigure = { gender, garmentIds: new Map(), colorIds: new Map() };
  for (const type of tailor.types) {
    const isWorn = !tailor.canOmit(type, gender) || Math.random() < (CHANCES[type] ?? RARE_CHANCE);
    const garment = pickRandom(tailor.listGarments(type, gender).filter((choice) => tailor.canWear(choice)));
    if (!isWorn || !garment) continue;
    figure = tailor.chooseGarment(figure, type, garment.id);
    for (const position of COLOR_POSITIONS) {
      const color = pickRandom(tailor.listColors(type).filter((choice) => tailor.canWear(choice)));
      if (color) figure = tailor.chooseColor(figure, type, { position, colorId: color.id });
    }
  }
  return figure;
};
