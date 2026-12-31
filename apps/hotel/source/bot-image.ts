import type { BotView } from '@volt/interface';
import type { FigureArt } from '@volt/scene';
import { paintImage } from './paint-image.ts';
import { dressPlainly, type RoomArt } from './room-art.ts';

const drawBot: Readonly<Record<BotView, (art: FigureArt) => Parameters<typeof paintImage>[0] | undefined>> = {
  head: (art) => art.portray()?.head,
  whole: (art) => art.drawPosed({ bodyDirection: 4, headDirection: 3, actions: new Set(['smile']) }),
  waving: (art) => art.drawPosed({ bodyDirection: 3, headDirection: 3, actions: new Set(['smile', 'wave']) }),
};

export const loadBotImage = async (art: RoomArt, figure: string, view: BotView): Promise<ImageData | undefined> => {
  const image = drawBot[view](await art.loadFigureArt(dressPlainly(figure)));
  return image && paintImage(image);
};
