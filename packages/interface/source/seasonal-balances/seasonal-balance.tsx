import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { findPointsName, locatePointsImage, readPointsTitle } from '../currency.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { SHOP_LINK } from '../link-controls.ts';
import { createBalanceChange } from './create-balance-change.ts';
import styles from './seasonal-balances.module.css';

interface SeasonalBalanceProps {
  readonly controls: Pick<HotelControls, 'links' | 'locateImage'>;
  readonly pointsType: number;
  readonly amount: number;
}

export const SeasonalBalance = (props: SeasonalBalanceProps) => {
  const readText = useFirstRoomTexts();
  const change = createBalanceChange(() => props.amount);
  const shownAmount = () => change()?.shownAmount ?? props.amount;
  return (
    <button
      class={styles['balance']}
      data-part="balance"
      type="button"
      data-currency={findPointsName(props.pointsType)}
      onClick={() => props.controls.links.follow(SHOP_LINK)}
    >
      <span class={styles['name']}>{readPointsTitle(readText, props.pointsType)}</span>
      <Show when={shownAmount() !== 0} fallback={<u>{readText('purse.shells.zero.amount.text')}</u>}>
        {shownAmount()}
      </Show>
      <span class={styles['icon']}>
        <img
          src={props.controls.locateImage(locatePointsImage(props.pointsType))}
          alt=""
          style={{ '--icon': `var(--icon-season-${findPointsName(props.pointsType)})` }}
        />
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
