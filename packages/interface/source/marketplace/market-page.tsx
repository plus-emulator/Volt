import type { MarketSearch } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { FIRST_SEARCH, MarketFilters } from './market-filters.tsx';
import { MarketOffers } from './market-offers.tsx';
import { MarketPurchase } from './market-purchase.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './marketplace.module.css';

interface MarketPageProps {
  readonly controls: MarketplaceControls;
}

const describeStatus = (readText: TextReader, offerCount: number | undefined): string => {
  if (offerCount === undefined) return readText('catalog.marketplace.searching');
  return offerCount > 0
    ? readText('catalog.marketplace.items_found', { count: offerCount })
    : readText('catalog.marketplace.no_items');
};

const MarketBrowser = (props: MarketPageProps) => {
  const readText = useWindowTexts();
  const { commands, loadDescriber, marketplace } = props.controls;
  const [search, setSearch] = createSignal(FIRST_SEARCH);
  const [selectedId, setSelectedId] = createSignal<number>();
  const [notice, setNotice] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const offers = followSource(marketplace, (source) => source.offers);
  const selected = createMemo(() => offers()?.find(({ id }) => id === selectedId()));
  const searchFor = (wanted: MarketSearch): void => {
    setSearch(wanted);
    commands.search(wanted);
  };
  const select = (offerId: number): void => {
    setNotice('');
    setSelectedId(offerId);
  };
  const settle = (message: string): void => {
    setNotice(message);
    commands.search(search());
  };
  onSettled(() => commands.search(search()));
  return (
    <div class={styles['market']}>
      <MarketFilters onSearch={searchFor} />
      <output class={styles['status']}>
        {notice() || describeStatus(readText, offers() && marketplace.offerCount)}
      </output>
      <MarketOffers
        offers={offers() ?? []}
        describe={describer()}
        selectedId={selectedId()}
        locateImage={props.controls.locateImage}
        onSelect={select}
      />
      <Show when={selected()} keyed>
        {(offer) => (
          <MarketPurchase
            offer={offer}
            title={describer()(offer.furniture).title}
            controls={props.controls}
            onSettle={settle}
          />
        )}
      </Show>
    </div>
  );
};

export const MarketPage = (props: MarketPageProps) => {
  const { commands, marketplace } = props.controls;
  const rules = followSource(marketplace, (source) => source.rules);
  onSettled(commands.requestRules);
  return (
    <Show when={rules()} fallback={<p class={styles['notice']}>Loading…</p>}>
      {(loadedRules) => (
        <Show when={loadedRules().isOpen} fallback={<p class={styles['notice']}>The marketplace is closed.</p>}>
          <MarketBrowser controls={props.controls} />
        </Show>
      )}
    </Show>
  );
};
