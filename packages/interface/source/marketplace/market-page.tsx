import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FurnitureDescriber } from '../building-controls.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { MarketFilters } from './market-filters.tsx';
import { createMarketSearch } from './create-market-search.ts';
import { MarketOffers } from './market-offers.tsx';
import { createMarketPurchase, type MarketPurchase } from './create-market-purchase.ts';
import { MarketConfirmation } from './market-confirmation.tsx';
import { MarketDetails } from './market-details.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './marketplace.module.css';

interface MarketPageProps {
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

const REFUSAL_TEXTS = {
  gone: { title: 'catalog.marketplace.not_available_title', text: 'catalog.marketplace.not_available_header' },
  replaced: { title: 'catalog.marketplace.confirm_higher_title', text: 'catalog.marketplace.confirm_higher_header' },
} as const;

interface PurchaseCardsProps extends MarketPageProps {
  readonly purchase: MarketPurchase;
  readonly describe: FurnitureDescriber;
}

const PurchaseCards = (props: PurchaseCardsProps) => {
  const readText = useWindowTexts();
  const averageDays = followSource(props.controls.marketplace.marketplace, ({ rules }) => rules?.averageDays ?? 0);
  return (
    <>
      <Show when={props.purchase.asked()}>
        {(offer) => (
          <MarketConfirmation
            offer={offer()}
            description={props.describe(offer().furniture)}
            averageDays={averageDays()}
            onConfirm={props.purchase.confirm}
            onClose={props.purchase.cancel}
          />
        )}
      </Show>
      <Show when={props.purchase.refusal()}>
        {(refusal) => (
          <PlainAlert
            title={readText(REFUSAL_TEXTS[refusal()].title)}
            text={readText(REFUSAL_TEXTS[refusal()].text)}
            onClose={props.purchase.forgetRefusal}
          />
        )}
      </Show>
      <PurchaseAlert notice={props.purchase.silence()} onClose={props.purchase.cancel} />
      <ShortageCard purchase={props.purchase.shortage} links={props.links} />
    </>
  );
};

const MarketBrowser = (props: MarketPageProps) => {
  const { loadDescriber, loadDescriptions } = props.controls.building;
  const { marketplace } = props.controls.marketplace;
  const [inspectedId, setInspectedId] = createSignal<number>();
  const describer = createMemo(() => loadDescriber());
  const descriptions = createMemo(() => loadDescriptions());
  const offers = followSource(marketplace, (source) => source.offers);
  const inspected = createMemo(() => offers()?.find(({ id }) => id === inspectedId()));
  const search = createMarketSearch(props.controls.marketplace);
  const purchase = createMarketPurchase(props.controls, () => {
    setInspectedId(undefined);
    search.repeat();
  });
  return (
    <>
      <div class={styles['market']} data-covered={inspected() ? '' : undefined}>
        <MarketFilters onSearch={search.start} />
        <output class={styles['status']}>{search.status()}</output>
        <MarketOffers
          offers={offers() ?? []}
          describe={describer()}
          onBuy={purchase.start}
          onInspect={setInspectedId}
        />
      </div>
      <Show when={inspected()}>
        {(offer) => (
          <MarketDetails
            offer={offer()}
            description={{
              ...describer()(offer().furniture),
              text: descriptions()(offer().furniture),
            }}
            controls={props.controls.marketplace}
            onBuy={() => purchase.start(offer())}
            onReturn={() => setInspectedId(undefined)}
          />
        )}
      </Show>
      <PurchaseCards {...props} purchase={purchase} describe={describer()} />
    </>
  );
};

export const MarketPage = (props: MarketPageProps) => {
  const readText = useWindowTexts();
  const { commands, marketplace } = props.controls.marketplace;
  const rules = followSource(marketplace, (source) => source.rules);
  onSettled(commands.requestRules);
  return (
    <Show when={rules()} fallback={<p class={styles['notice']}>{readText('generic.loading')}</p>}>
      {(loadedRules) => (
        <Show
          when={loadedRules().isOpen}
          fallback={<p class={styles['notice']}>{readText('inventory.marketplace.result.3')}</p>}
        >
          <MarketBrowser {...props} />
        </Show>
      )}
    </Show>
  );
};
