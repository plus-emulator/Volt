import { lazy } from 'solid-js';
import { isSeasonalType } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { SeasonalBalancesProps } from './seasonal-balances.tsx';

const SeasonalBalances = lazy(() => import('./seasonal-balances.tsx'), { export: 'SeasonalBalances' });

export const OpenSeasonalBalances = (props: SeasonalBalancesProps) => {
  const hasBalances = followSource(props.purse, ({ points }) => [...points.keys()].some(isSeasonalType));
  return (
    <LoadedPanel when={hasBalances()}>
      <SeasonalBalances {...props} />
    </LoadedPanel>
  );
};
