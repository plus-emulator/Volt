import type { MarketplaceRules, MarketSearch } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { MarketFilters } from './market-filters.tsx';
import { MarketOffers } from './market-offers.tsx';
import { MarketPurchase } from './market-purchase.tsx';
import styles from './marketplace.module.css';

const EVERYTHING: MarketSearch = { query: '', lowestPrice: undefined, highestPrice: undefined, order: 'cheapest' };

interface MarketPageProps {
  readonly controls: MarketplaceControls;
}

interface MarketBrowserProps extends MarketPageProps {
  readonly rules: MarketplaceRules;
}

const MarketBrowser = (props: MarketBrowserProps) => {
  const { commands, loadDescriber, marketplace } = props.controls;
  const [search, setSearch] = createSignal(EVERYTHING);
  const [selectedId, setSelectedId] = createSignal<number>();
  const [notice, setNotice] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const offers = followSource(marketplace, (source) => source.offers);
  const selected = createMemo(() => offers()?.find(({ id }) => id === selectedId()));
  const summary = () => (offers() ? `Kinds of furniture on sale: ${marketplace.offerCount}` : 'Searching…');
  const select = (offerId: number): void => {
    setNotice('');
    setSelectedId(offerId);
  };
  const settle = (message: string): void => {
    setNotice(message);
    commands.search(search());
  };
  followSearch(search, commands.search);
  return (
    <div class={styles['market']}>
      <MarketFilters
        search={search()}
        rules={props.rules}
        onChange={(change) => setSearch((current) => ({ ...current, ...change }))}
      />
      <output>{notice() || summary()}</output>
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
          <MarketBrowser rules={loadedRules()} controls={props.controls} />
        </Show>
      )}
    </Show>
  );
};
