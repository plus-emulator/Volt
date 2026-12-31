import type { MarketSearch } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FurnitureDescriber } from '../building-controls.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import type { LinkControls } from '../link-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { FIRST_SEARCH, MarketFilters } from './market-filters.tsx';
import { MarketOffers } from './market-offers.tsx';
import { createMarketPurchase, type MarketPurchase } from './create-market-purchase.ts';
import { MarketConfirmation } from './market-confirmation.tsx';
import { MarketDetails } from './market-details.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './marketplace.module.css';

interface MarketPageProps {
  readonly controls: MarketplaceControls;
  readonly links: LinkControls;
}

const describeStatus = (readText: TextReader, offerCount: number | undefined): string => {
  if (offerCount === undefined) return '';
  return offerCount > 0
    ? readText('catalog.marketplace.items_found', { count: offerCount })
    : readText('catalog.marketplace.no_items');
};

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
  const averageDays = followSource(props.controls.marketplace, ({ rules }) => rules?.averageDays ?? 0);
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
  const readText = useWindowTexts();
  const { commands, loadDescriber, marketplace } = props.controls;
  const [search, setSearch] = createSignal(FIRST_SEARCH);
  const [inspectedId, setInspectedId] = createSignal<number>();
  const describer = createMemo(() => loadDescriber());
  const offers = followSource(marketplace, (source) => source.offers);
  const inspected = createMemo(() => offers()?.find(({ id }) => id === inspectedId()));
  const searchFor = (wanted: MarketSearch): void => {
    setSearch(wanted);
    commands.search(wanted);
  };
  const purchase = createMarketPurchase(props.controls, () => {
    setInspectedId(undefined);
    commands.search(search());
  });
  onSettled(() => commands.search(search()));
  return (
    <>
      <div class={styles['market']} data-covered={inspected() ? '' : undefined}>
        <MarketFilters onSearch={searchFor} />
        <output class={styles['status']}>{describeStatus(readText, offers() && marketplace.offerCount)}</output>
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
            description={describer()(offer().furniture)}
            controls={props.controls}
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
  const { commands, marketplace } = props.controls;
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
