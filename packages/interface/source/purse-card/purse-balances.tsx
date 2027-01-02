import type { Purse } from '@volt/world';
import { For } from 'solid-js';
import {
  CREDITS,
  DIAMONDS,
  findCurrency,
  findPointsName,
  isSeasonalType,
  locatePointsImage,
  readPointsTitle,
} from '../currency.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import styles from './purse-balances.module.css';
import type { HotelControls } from '../hotel-controls.ts';

interface PurseBalancesProps {
  readonly controls: Pick<HotelControls, 'links' | 'locateImage' | 'purse'>;
}

const SHOP_LINK = 'catalog/open';

const listBalances = ({ credits, points }: Purse) => {
  const balances = [...points]
    .filter(([pointsType]) => !isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({ pointsType, amount }));
  const diamonds = balances.filter(({ pointsType }) => pointsType === DIAMONDS);
  const others = balances.filter(({ pointsType }) => pointsType !== DIAMONDS);
  return [...diamonds, { pointsType: CREDITS, amount: credits }, ...others];
};

export const PurseBalances = (props: PurseBalancesProps) => {
  const readText = useFirstRoomTexts();
  const balances = followSource(props.controls.purse, listBalances);
  return (
    <ul class={styles['balances']} aria-label="Your purse">
      <For each={balances()} keyed={({ pointsType }) => pointsType}>
        {(balance) => (
          <li>
            <button
              class={styles['balance']}
              type="button"
              data-currency={findPointsName(balance().pointsType)}
              data-landmark={findPointsName(balance().pointsType)}
              title={readPointsTitle(readText, balance().pointsType)}
              onClick={() => props.controls.links.follow(findCurrency(balance().pointsType)?.pageLink ?? SHOP_LINK)}
            >
              {balance().amount}
              <img
                src={props.controls.locateImage(locatePointsImage(balance().pointsType))}
                alt={readPointsTitle(readText, balance().pointsType)}
                style={{ '--icon': `var(--icon-${findPointsName(balance().pointsType)})` }}
              />
            </button>
          </li>
        )}
      </For>
    </ul>
  );
};
