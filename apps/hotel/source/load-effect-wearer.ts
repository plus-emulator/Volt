import type { TurnedFigure } from '@volt/interface';
import { drawEffectWearer } from '@volt/scene';
import { paintLayers } from './paint-layers.ts';
import { dressPlainly, type RoomArt } from './room-art.ts';

interface EffectWearer {
  readonly figure: string;
  readonly direction: number;
  readonly effectNumber: number;
}

export const loadEffectWearer = async (
  art: RoomArt,
  { direction, effectNumber, figure }: EffectWearer,
): Promise<TurnedFigure | undefined> => {
  const [figureArt, effect] = await Promise.all([
    art.loadFigureArt(dressPlainly(figure)),
    art.loadEffect(effectNumber),
  ]);
  return effect ? paintLayers(drawEffectWearer(figureArt, effect, direction)) : art.loadTurnedFigure(figure, direction);
};
