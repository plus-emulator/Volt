import type { AreaHider, BackdropTone, RecolorScope, SavedFigure } from '@volt/world';

export interface FurnitureSettings {
  readonly changeStackHeight: (change: { readonly furnitureId: number; readonly height: number }) => void;
  readonly changeWalkHeight: (
    change: { readonly furnitureId: number; readonly height: number },
    canShareTile: boolean,
  ) => void;
  readonly liftAboveStack: (furnitureId: number) => void;
  readonly nudgeStackHeight: (furnitureId: number, isDown: boolean) => void;
  readonly dressMannequin: (furnitureId: number) => void;
  readonly nameMannequin: (furnitureId: number, name: string) => void;
  readonly changeGateFigure: (furnitureId: number, figure: SavedFigure) => void;
  readonly changeBackdrop: (furnitureId: number, tone: BackdropTone) => void;
  readonly changeAreaHider: (furnitureId: number, hider: AreaHider) => void;
  readonly pairTeleporters: (furnitureId: number, partnerId: number) => void;
  readonly recolor: (recoloring: {
    readonly furnitureId: number;
    readonly scope: RecolorScope;
    readonly color: number;
  }) => void;
}
