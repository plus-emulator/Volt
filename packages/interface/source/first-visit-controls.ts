import type { FirstVisit, SavedFigure } from '@volt/world';

export interface FirstVisitControls {
  readonly firstVisit: FirstVisit;
  readonly commands: {
    readonly finishStyle: (name: string, figure: SavedFigure) => void;
    readonly chooseRoom: (roomType: string) => void;
  };
}
