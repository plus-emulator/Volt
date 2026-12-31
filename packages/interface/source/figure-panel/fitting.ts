import type { SavedFigure } from '@volt/world';
import { type ChosenFigure, isSameFigure } from './chosen-figure.ts';
import type { Tailor } from './tailor.ts';

export interface Fitting {
  readonly worn: ChosenFigure;
  readonly chosen: ChosenFigure;
  readonly unansweredFigures: readonly SavedFigure[];
}

export const sendFigure = (fitting: Fitting, sentFigure: SavedFigure): Fitting => {
  const otherFigures = fitting.unansweredFigures.filter((figure) => !isSameFigure(figure, sentFigure));
  return { ...fitting, unansweredFigures: [...otherFigures, sentFigure] };
};

export const changeWorn = (fitting: Fitting, worn: ChosenFigure, tailor: Tailor): Fitting => {
  const { chosen, unansweredFigures } = fitting;
  const wornFigure = tailor.describe(worn);
  const answeredIndex = Math.max(
    0,
    unansweredFigures.findLastIndex((figure) => isSameFigure(figure, wornFigure)),
  );
  const replacedFigure = unansweredFigures[answeredIndex] ?? tailor.describe(fitting.worn);
  const hasOtherChoice = !isSameFigure(tailor.describe(chosen), replacedFigure);
  return {
    worn,
    chosen: hasOtherChoice ? chosen : worn,
    unansweredFigures: unansweredFigures.slice(answeredIndex + 1),
  };
};
