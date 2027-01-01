import type { SavedFigure } from '@volt/world';
import { type Accessor, createMemo, createSignal, untrack } from 'solid-js';
import { type ChosenFigure, readChosenFigure } from '../figure-panel/chosen-figure.ts';
import type { Tailor } from '../figure-panel/tailor.ts';
import { listStarterFigures } from './starter-figures.ts';

const HAIR = 'hr';
const BOY = 'M';

interface Style {
  readonly figure: ChosenFigure;
  readonly activeType: string;
  readonly latestGarment: string;
  readonly drawCount: number;
}

const countChanges = (first: ChosenFigure, second: ChosenFigure): number =>
  [...second.garmentIds].filter(([type, garmentId]) => first.garmentIds.get(type) !== garmentId).length;

const drawFigure = (tailor: Tailor, gender: string, worn?: ChosenFigure): ChosenFigure => {
  const starters = listStarterFigures(gender).map((figure) => readChosenFigure({ figure, gender }));
  const others = worn ? starters.filter((starter) => countChanges(worn, starter) > 1) : starters;
  const drawn = others[Math.floor(Math.random() * others.length)];
  return tailor.changeGender(drawn ?? readChosenFigure({ figure: '', gender }), gender);
};

const nameGarment = (type: string, figure: ChosenFigure): string => `${type}-${figure.garmentIds.get(type) ?? ''}`;

export const createStyle = (tailor: Accessor<Tailor>) => {
  const drawStyle = (gender: string, earlier?: Style): Style => {
    const figure = drawFigure(untrack(tailor), gender, earlier?.figure);
    const drawCount = (earlier?.drawCount ?? 0) + 1;
    return { figure, activeType: HAIR, latestGarment: nameGarment(HAIR, figure), drawCount };
  };
  const [style, setStyle] = createSignal(drawStyle(BOY));
  const changeFigure = (figure: ChosenFigure, activeType: string, latestGarment: string): void => {
    setStyle((current) => ({ ...current, figure, activeType, latestGarment }));
  };
  return {
    figure: () => style().figure,
    gender: createMemo(() => style().figure.gender),
    activeType: createMemo(() => style().activeType),
    latestGarment: createMemo(() => style().latestGarment),
    drawCount: createMemo(() => style().drawCount),
    described: createMemo<SavedFigure>(() => tailor().describe(style().figure)),
    draw: (gender: string): void => {
      setStyle((current) => drawStyle(gender, current));
    },
    wear: (type: string, garmentId: number): void => {
      const { figure } = style();
      const isWorn = figure.garmentIds.get(type) === garmentId;
      if (isWorn && tailor().canOmit(type, figure.gender)) changeFigure(tailor().omitGarment(figure, type), type, '');
      else changeFigure(tailor().chooseGarment(figure, type, garmentId), type, `${type}-${garmentId}`);
    },
    color: (colorId: number): void => {
      const { activeType, figure, latestGarment } = style();
      changeFigure(tailor().chooseColor(figure, activeType, { position: 0, colorId }), activeType, latestGarment);
    },
  };
};

export type PlayerStyle = ReturnType<typeof createStyle>;
