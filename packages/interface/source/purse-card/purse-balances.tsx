import type { Purse } from '@volt/world';
import { For } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { CREDITS_IMAGE, findPointsName, isSeasonalType, locatePointsImage } from '../currency.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { FirstRoomTextKey } from '../window-text-keys/first-room-text-keys.ts';
import styles from './purse-balances.module.css';

type PurseBalancesProps = Pick<CatalogueControls, 'links' | 'locateImage' | 'purse'>;

const TITLE_KEYS: Readonly<Record<string, FirstRoomTextKey>> = {
  credits: 'purse_coins',
  diamonds: 'achievements.activitypoint.5',
  duckets: 'achievements.activitypoint.0',
};

const PAGE_LINKS: Readonly<Record<string, string>> = {
  diamonds: 'catalog/open/loyalty_info',
  duckets: 'catalog/open/ducket_info',
};

const SHOP_LINK = 'catalog/open';

const listBalances = ({ credits, points }: Purse) => {
  const pointBalances = [...points]
    .filter(([pointsType]) => !isSeasonalType(pointsType))
    .map(([pointsType, amount]) => ({
      name: findPointsName(pointsType),
      amount,
      image: locatePointsImage(pointsType),
    }));
  const [diamonds = [], others = []] = [true, false].map((isFirst) =>
    pointBalances.filter(({ name }) => (name === 'diamonds') === isFirst),
  );
  return [...diamonds, { name: 'credits', amount: credits, image: CREDITS_IMAGE }, ...others];
};

export const PurseBalances = (props: PurseBalancesProps) => {
  const readText = useFirstRoomTexts();
  const balances = followSource(props.purse, listBalances);
  const readTitle = (name: string): string => {
    const key = TITLE_KEYS[name];
    return key ? readText(key) : name;
  };
  return (
    <ul class={styles['balances']} aria-label="Your purse">
      <For each={balances()} keyed={({ name }) => name}>
        {(balance) => (
          <li>
            <button
              class={styles['balance']}
              type="button"
              data-currency={balance().name}
              title={readTitle(balance().name)}
              onClick={() => props.links.follow(PAGE_LINKS[balance().name] ?? SHOP_LINK)}
            >
              {balance().amount}
              <img
                src={props.locateImage(balance().image)}
                alt={readTitle(balance().name)}
                style={{ '--icon': `var(--icon-${balance().name})` }}
              />
            </button>
          </li>
        )}
      </For>
    </ul>
  );
};
