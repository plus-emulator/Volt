import type { WiredCount, WiredFault, WiredLoad } from '@volt/world';

export type Pressure = 'low' | 'high' | 'full';

type LoadLineKey = 'usage' | 'floorfurni' | 'wallfurni' | 'perm_furni_vars' | 'perm_user_vars' | 'perm_global_vars';

export interface LoadLine {
  readonly key: LoadLineKey;
  readonly read: (load: WiredLoad) => WiredCount;
  readonly highShare: number;
  readonly fullShare: number;
}

const USAGE: LoadLine = { key: 'usage', read: ({ cost }) => cost, highShare: 0.3, fullShare: 0.7 };
const FURNITURE_SHARES = { highShare: 0.6, fullShare: 0.85 };
const VARIABLE_SHARES = { highShare: 0.5, fullShare: 0.8 };
const FURNITURE_LINES: readonly LoadLine[] = [
  { key: 'floorfurni', read: ({ floorFurniture }) => floorFurniture, ...FURNITURE_SHARES },
  { key: 'wallfurni', read: ({ wallFurniture }) => wallFurniture, ...FURNITURE_SHARES },
];

export const LINES_BEFORE_HEAVY: readonly LoadLine[] = [USAGE];
export const LINES_AFTER_HEAVY: readonly LoadLine[] = [
  ...FURNITURE_LINES,
  { key: 'perm_furni_vars', read: ({ furnitureVariables }) => furnitureVariables, ...VARIABLE_SHARES },
  { key: 'perm_user_vars', read: ({ playerVariables }) => playerVariables, ...VARIABLE_SHARES },
  { key: 'perm_global_vars', read: ({ roomVariables }) => roomVariables, ...VARIABLE_SHARES },
];

export const findPressure = ({ amount, limit }: WiredCount, { fullShare, highShare }: LoadLine): Pressure => {
  const share = amount / limit;
  if (share < highShare) return 'low';
  return share < fullShare ? 'high' : 'full';
};

export const hasTrouble = (load: WiredLoad | undefined, faults: readonly WiredFault[]): boolean =>
  load !== undefined &&
  (load.isHeavy ||
    faults.some(({ count }) => count > 0) ||
    [USAGE, ...FURNITURE_LINES].some((line) => findPressure(line.read(load), line) !== 'low'));
