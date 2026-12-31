import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { findPointsName, locatePointsImage } from '../currency.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { FirstRoomTextKey } from '../window-text-keys/first-room-text-keys.ts';
import { createBalanceChange } from './create-balance-change.ts';
import styles from './seasonal-balances.module.css';

interface SeasonalBalanceProps extends Pick<CatalogueControls, 'links' | 'locateImage'> {
  readonly pointsType: number;
  readonly amount: number;
}

const TITLE_KEYS: Readonly<Record<string, FirstRoomTextKey>> = {
  stars: 'stars.currency.name',
  snowflakes: 'snowflakes.currency.name',
  letters: 'letter.currency.name',
  popsicles: 'popsicles.currency.name',
};

const SHOP_LINK = 'catalog/open';

export const SeasonalBalance = (props: SeasonalBalanceProps) => {
  const readText = useFirstRoomTexts();
  const change = createBalanceChange(() => props.amount);
  const shownAmount = () => change()?.shownAmount ?? props.amount;
  const name = () => findPointsName(props.pointsType);
  const title = () => {
    const key = TITLE_KEYS[name()];
    return key ? readText(key) : name();
  };
  return (
    <button
      class={styles['balance']}
      type="button"
      data-currency={name()}
      onClick={() => props.links.follow(SHOP_LINK)}
    >
      <span class={styles['name']}>{title()}</span>
      <Show when={shownAmount() !== 0} fallback={<u>{readText('purse.shells.zero.amount.text')}</u>}>
        {shownAmount()}
      </Show>
      <span class={styles['icon']}>
        <img src={props.locateImage(locatePointsImage(props.pointsType))} alt="" />
      </span>
      <Show when={change()}>
        {(shown) => (
          <span
            class={styles['change']}
            style={{ '--place': shown().place, opacity: 1 - Math.abs(1 - 2 * shown().place) }}
          >
            {shown().difference > 0 ? '+' : ''}
            {shown().difference}
          </span>
        )}
      </Show>
    </button>
  );
};
