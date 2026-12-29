import type { Purse } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { CREDITS_IMAGE, findPointsName, locatePointsImage } from '../currency.ts';
import styles from './purse-balances.module.css';

type PurseBalancesProps = Pick<CatalogueControls, 'locateImage' | 'purse'>;

const listBalances = ({ credits, points }: Purse) => [
  { name: 'credits', amount: credits, image: CREDITS_IMAGE },
  ...Array.from(points, ([pointsType, amount]) => ({
    name: findPointsName(pointsType),
    amount,
    image: locatePointsImage(pointsType),
  })),
];

export const PurseBalances = (props: PurseBalancesProps) => {
  const [balances, setBalances] = createSignal(listBalances(props.purse));
  onCleanup(props.purse.subscribe(() => setBalances(listBalances(props.purse))));
  return (
    <ul class={styles['balances']} aria-label="Your purse">
      <For each={balances()}>
        {({ amount, image, name }) => (
          <li class={styles['balance']} data-currency={name} title={name}>
            {amount}
            <img src={props.locateImage(image)} alt={name} />
          </li>
        )}
      </For>
    </ul>
  );
};
