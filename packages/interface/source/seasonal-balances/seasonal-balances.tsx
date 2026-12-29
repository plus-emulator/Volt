import type { Purse } from '@volt/world';
import { For, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { findPointsName, isSeasonalType, locatePointsImage } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import styles from './seasonal-balances.module.css';

type SeasonalBalancesProps = Pick<CatalogueControls, 'locateImage' | 'purse'>;

const listBalances = ({ points }: Purse) =>
  [...points]
    .filter(([pointsType]) => isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({
      name: findPointsName(pointsType),
      amount,
      image: locatePointsImage(pointsType),
    }));

export const SeasonalBalances = (props: SeasonalBalancesProps) => {
  const balances = followSource(props.purse, listBalances);
  return (
    <Show when={balances().length > 0}>
      <ul class={styles['balances']} aria-label="Your seasonal points">
        <For each={balances()}>
          {({ amount, image, name }) => (
            <li class={styles['balance']} data-currency={name} title={name}>
              <span class={styles['name']}>{name}</span>
              {amount}
              <span class={styles['icon']}>
                <img src={props.locateImage(image)} alt="" />
              </span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
