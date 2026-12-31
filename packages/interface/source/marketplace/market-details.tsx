import type { MarketHistory, MarketOffer } from '@volt/world';
import { createEffect, createSignal, For, Show } from 'solid-js';
import type { OfferDescription } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { LimitedPlaque } from '../limited-plaque/limited-plaque.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './market-details.module.css';
import { PriceChart } from './price-chart.tsx';

const NO_AVERAGE = ' - ';
const FEWEST_DAYS = 2;
const CHARTS = ['price_development', 'trade_volume'] as const;

interface MarketDetailsProps {
  readonly offer: MarketOffer;
  readonly description: OfferDescription;
  readonly controls: MarketplaceControls;
  readonly onBuy: () => void;
  readonly onReturn: () => void;
}

interface OfferHistoryProps {
  readonly history: MarketHistory | undefined;
}

const OfferSummary = (props: Omit<MarketDetailsProps, 'onReturn'> & OfferHistoryProps) => {
  const readText = useWindowTexts();
  const averageDays = followSource(props.controls.marketplace, ({ rules }) => rules?.averageDays ?? 0);
  return (
    <div class={styles['summary']}>
      <span class={styles['picture']}>
        <img src={props.description.iconUrl} alt="" />
        <Show when={props.offer.furniture.limitedEdition}>
          {(edition) => (
            <span class={styles['plaque']}>
              <LimitedPlaque edition={edition()} />
            </span>
          )}
        </Show>
      </span>
      <strong class={styles['name']}>{props.description.title}</strong>
      <span class={styles['text']}>{props.description.text}</span>
      <span class={styles['facts']}>
        <span>{readText('catalog.marketplace.offer_details.price', { price: props.offer.price })}</span>
        <span>
          {readText('catalog.marketplace.offer_details.offer_count', {
            count: props.history?.offerCount ?? props.offer.offerCount,
          })}
        </span>
        <span>
          {readText('catalog.marketplace.offer_details.average_price', {
            days: averageDays(),
            average: props.offer.averagePrice || NO_AVERAGE,
          })}
        </span>
      </span>
      <span class={styles['buy']}>
        <PushButton onPress={props.onBuy}>{readText('buy')}</PushButton>
      </span>
    </div>
  );
};

const OfferCharts = (props: OfferHistoryProps) => {
  const readText = useWindowTexts();
  const [chart, setChart] = createSignal<(typeof CHARTS)[number]>('price_development');
  const hasChart = () => (props.history?.days.length ?? 0) >= FEWEST_DAYS;
  const describeChart = (): string =>
    hasChart()
      ? readText(`catalog.marketplace.offer_details.chart_title.${chart()}`, { days: props.history?.dayCount ?? 0 })
      : readText('catalog.marketplace.offer_details.chart_title.not_available');
  return (
    <>
      <div class={styles['charts']}>
        <For each={CHARTS}>
          {(name) => (
            <PushButton isPressed={chart() === name} onPress={() => setChart(name)}>
              {readText(`catalog.marketplace.offer_details.${name}`)}
            </PushButton>
          )}
        </For>
      </div>
      <p class={styles['chartTitle']}>{props.history ? describeChart() : readText('generic.loading')}</p>
      <div class={styles['plot']}>
        <Show when={hasChart() && props.history}>
          {(shown) => (
            <PriceChart
              title={describeChart()}
              days={shown().days.map(({ averagePrice, dayOffset, soldCount }) => ({
                dayOffset,
                amount: chart() === 'price_development' ? averagePrice : soldCount,
              }))}
            />
          )}
        </Show>
      </div>
    </>
  );
};

export const MarketDetails = (props: MarketDetailsProps) => {
  const readText = useWindowTexts();
  const { commands, marketplace } = props.controls;
  const latest = followSource(marketplace, ({ history }) => history);
  const history = () => {
    const shown = latest();
    const { kind, typeId } = props.offer.furniture;
    return shown?.kind === kind && shown.typeId === typeId ? shown : undefined;
  };
  createEffect(
    () => props.offer.furniture,
    (furniture) => commands.requestHistory(furniture),
  );
  return (
    <section class={styles['details']} aria-label={props.description.title}>
      <PushButton onPress={props.onReturn}>{readText('catalog.marketplace.offer_details.back')}</PushButton>
      <OfferSummary {...props} history={history()} />
      <OfferCharts history={history()} />
    </section>
  );
};
