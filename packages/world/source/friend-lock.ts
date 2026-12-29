import type { FloorFurniture } from './furniture.ts';

interface EngravedFriend {
  readonly name: string;
  readonly figure: string;
}

export interface Engraving {
  readonly friends: readonly [EngravedFriend, EngravedFriend];
  readonly date: string;
}

const LOCKED = '1';

export const readEngraving = ({ texts }: Pick<FloorFurniture, 'texts'>): Engraving | undefined => {
  const [state, firstName = '', secondName = '', firstFigure = '', secondFigure = '', date = ''] = texts;
  if (state !== LOCKED || firstName === '') return undefined;
  return {
    friends: [
      { name: firstName, figure: firstFigure },
      { name: secondName, figure: secondFigure },
    ],
    date,
  };
};
