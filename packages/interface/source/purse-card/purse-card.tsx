import type { Purse } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import { CREDITS_IMAGE, findPointsName, locatePointsImage } from '../currency.ts';
import styles from './purse-card.module.css';

interface PurseCardProps {
  readonly purse: Purse;
  readonly locateImage: (path: string) => string;
}

const listBalances = ({ credits, points }: Purse) => [
  { name: 'credits', amount: credits, image: CREDITS_IMAGE },
  ...Array.from(points, ([pointsType, amount]) => ({
    name: findPointsName(pointsType),
    amount,
    image: locatePointsImage(pointsType),
  })),
];

export const PurseCard = (props: PurseCardProps) => {
  const [balances, setBalances] = createSignal(listBalances(props.purse));
  onCleanup(props.purse.subscribe(() => setBalances(listBalances(props.purse))));
  return (
    <ul class={styles['purse']} aria-label="Your purse">
      <For each={balances()}>
        {({ amount, image, name }) => (
          <li class={styles['balance']} title={name}>
            {amount}
            <img src={props.locateImage(image)} alt={name} />
          </li>
        )}
      </For>
    </ul>
  );
};
