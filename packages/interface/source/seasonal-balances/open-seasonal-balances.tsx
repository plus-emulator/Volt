import { lazy, Show } from 'solid-js';
import { isSeasonalType } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import styles from './open-seasonal-balances.module.css';
import type { SeasonalBalancesProps } from './seasonal-balances.tsx';

const SeasonalBalances = lazy(() => import('./seasonal-balances.tsx'), { export: 'SeasonalBalances' });

export const OpenSeasonalBalances = (props: SeasonalBalancesProps) => {
  const count = followSource(props.controls.purse, ({ points }) => [...points.keys()].filter(isSeasonalType).length);
  return (
    <Show when={count() > 0}>
      <div class={styles['place']} style={{ '--balance-count': count() }}>
        <LoadedPanel when>
          <SeasonalBalances controls={props.controls} />
        </LoadedPanel>
      </div>
    </Show>
  );
};
