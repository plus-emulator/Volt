import type { Purse } from '@volt/world';
import { For } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { CREDITS_IMAGE, findPointsName, isSeasonalType, locatePointsImage } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import styles from './purse-balances.module.css';

type PurseBalancesProps = Pick<CatalogueControls, 'locateImage' | 'purse'>;

const listBalances = ({ credits, points }: Purse) => [
  { name: 'credits', amount: credits, image: CREDITS_IMAGE },
  ...[...points]
    .filter(([pointsType]) => !isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({
      name: findPointsName(pointsType),
      amount,
      image: locatePointsImage(pointsType),
    })),
];

export const PurseBalances = (props: PurseBalancesProps) => {
  const balances = followSource(props.purse, listBalances);
  return (
    <ul class={styles['balances']} aria-label="Your purse">
      <For each={balances()} keyed={({ name }) => name}>
        {(balance) => (
          <li class={styles['balance']} data-currency={balance().name} title={balance().name}>
            {balance().amount}
            <img
              src={props.locateImage(balance().image)}
              alt={balance().name}
              style={{ '--icon': `var(--icon-${balance().name})` }}
            />
          </li>
        )}
      </For>
    </ul>
  );
};
