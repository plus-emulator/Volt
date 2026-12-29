import type { Trade } from '@volt/world';

export interface TradeControls {
  readonly trade: Trade;
  readonly commands: {
    readonly start: (roomIndex: number) => void;
    readonly offer: (furnitureIds: readonly number[]) => void;
    readonly withdraw: (furnitureId: number) => void;
    readonly accept: () => void;
    readonly reconsider: () => void;
    readonly confirm: () => void;
    readonly cancel: () => void;
  };
}
