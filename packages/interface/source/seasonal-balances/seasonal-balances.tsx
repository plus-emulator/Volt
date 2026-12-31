import type { Purse } from '@volt/world';
import { For, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { isSeasonalType } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { SeasonalBalance } from './seasonal-balance.tsx';
import styles from './seasonal-balances.module.css';

type SeasonalBalancesProps = Pick<CatalogueControls, 'links' | 'locateImage' | 'purse'>;

const listBalances = ({ points }: Purse) =>
  [...points]
    .filter(([pointsType]) => isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({ pointsType, amount }));

export const SeasonalBalances = (props: SeasonalBalancesProps) => {
  const balances = followSource(props.purse, listBalances);
  return (
    <Show when={balances().length > 0}>
      <ul class={styles['balances']}>
        <For each={balances()} keyed={({ pointsType }) => pointsType}>
          {(balance) => (
            <li>
              <SeasonalBalance {...balance()} links={props.links} locateImage={props.locateImage} />
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
