import type { Purse } from '@volt/world';
import { For } from 'solid-js';
import { isSeasonalType } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { SeasonalBalance } from './seasonal-balance.tsx';
import styles from './seasonal-balances.module.css';
import type { HotelControls } from '../hotel-controls.ts';

export interface SeasonalBalancesProps {
  readonly controls: Pick<HotelControls, 'links' | 'locateImage' | 'purse'>;
}

const listBalances = ({ points }: Purse) =>
  [...points]
    .filter(([pointsType]) => isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({ pointsType, amount }));

export const SeasonalBalances = (props: SeasonalBalancesProps) => {
  const balances = followSource(props.controls.purse, listBalances);
  return (
    <ul class={styles['balances']}>
      <For each={balances()} keyed={({ pointsType }) => pointsType}>
        {(balance) => (
          <li>
            <SeasonalBalance {...balance()} controls={props.controls} />
          </li>
        )}
      </For>
    </ul>
  );
};
