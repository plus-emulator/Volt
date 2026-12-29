import type { MarketFurniture, MarketHistory as History } from '@volt/world';
import { createEffect, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import styles from './market-history.module.css';

const CHART_HEIGHT = 32;
const DAY_WIDTH = 8;

interface MarketHistoryProps {
  readonly furniture: Pick<MarketFurniture, 'kind' | 'typeId'>;
  readonly controls: MarketplaceControls;
}

const describeDay = ({ averagePrice, dayOffset, soldCount }: History['days'][number]): string =>
  `${dayOffset === 0 ? 'Today' : `${-dayOffset} days ago`}: ${soldCount} sold for ${averagePrice} credits on average`;

const PriceChart = (props: { readonly history: History }) => {
  const highestPrice = () => Math.max(1, ...props.history.days.map(({ averagePrice }) => averagePrice));
  const findHeight = (price: number): number => Math.max(2, (price / highestPrice()) * CHART_HEIGHT);
  return (
    <svg
      class={styles['chart']}
      viewBox={`0 0 ${(props.history.dayCount + 1) * DAY_WIDTH} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Prices of the last ${props.history.dayCount} days`}
    >
      <For each={props.history.days}>
        {(day) => (
          <rect
            x={(props.history.dayCount + day.dayOffset) * DAY_WIDTH}
            y={CHART_HEIGHT - findHeight(day.averagePrice)}
            width={DAY_WIDTH - 1}
            height={findHeight(day.averagePrice)}
          >
            <title>{describeDay(day)}</title>
          </rect>
        )}
      </For>
    </svg>
  );
};

export const MarketHistory = (props: MarketHistoryProps) => {
  const { commands, marketplace } = props.controls;
  const latest = followSource(marketplace, ({ history }) => history);
  const averageDays = followSource(marketplace, ({ rules }) => rules?.averageDays);
  const history = () => {
    const shown = latest();
    return shown?.kind === props.furniture.kind && shown.typeId === props.furniture.typeId ? shown : undefined;
  };
  createEffect(
    () => ({ kind: props.furniture.kind, typeId: props.furniture.typeId }),
    (furniture) => commands.requestHistory(furniture),
  );
  return (
    <div class={styles['history']}>
      <Show when={history()} fallback="Loading the prices…">
        {(shown) => (
          <>
            <span>
              {shown().averagePrice > 0
                ? `Sold for ${shown().averagePrice} credits on average in ${averageDays() ?? 0} days.`
                : `Not sold in the last ${averageDays() ?? 0} days.`}{' '}
              {shown().offerCount > 0
                ? `${shown().offerCount} on sale from ${shown().lowestPrice} credits.`
                : 'None on sale now.'}
            </span>
            <Show when={shown().days.length > 0}>
              <PriceChart history={shown()} />
            </Show>
          </>
        )}
      </Show>
    </div>
  );
};
