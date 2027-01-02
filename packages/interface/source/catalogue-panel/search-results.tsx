import type { CatalogueOffer } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './offer-browser.module.css';
import { createOfferPuller } from './create-offer-puller.ts';
import { OfferFooter } from './offer-footer.tsx';
import { OfferPreview } from './offer-preview.tsx';
import type { SearchedOffer } from './search-catalogue.ts';

const CELL_SIZE = IS_TOUCH ? 44 : 39;
const SEARCH_PAGE = { layout: 'default_3x3', texts: [] };

interface SearchResultsProps {
  readonly offers: readonly SearchedOffer[];
  readonly controls: Pick<
    HotelControls,
    | 'announcements'
    | 'building'
    | 'catalogue'
    | 'club'
    | 'contents'
    | 'links'
    | 'locateImage'
    | 'music'
    | 'purse'
    | 'room'
  >;
}

const SearchedPreview = (props: {
  readonly offer: CatalogueOffer | undefined;
  readonly controls: Pick<HotelControls, 'announcements' | 'building' | 'catalogue' | 'locateImage' | 'music'>;
  readonly onPull: (offer: CatalogueOffer) => void;
}) => {
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  return (
    <Show
      when={props.offer}
      fallback={
        <div class={styles['teaser']}>
          <img class={styles['poster']} src={props.controls.locateImage('catalogue/credits_v3_teaser.gif')} alt="" />
        </div>
      }
    >
      {(offer) => (
        <OfferPreview
          offer={offer()}
          description={describer()(offer())}
          controls={props.controls}
          onPull={() => props.onPull(offer())}
          price={offer().canChooseQuantity || props.controls.catalogue.warehouse ? undefined : offer()}
        />
      )}
    </Show>
  );
};

const createOfferChoice = (props: SearchResultsProps) => {
  const [chosen, setChosen] = createSignal<SearchedOffer | undefined>((previous) =>
    props.offers.find(({ offer }) => offer.offerId === previous?.offer.offerId),
  );
  const foundOffer = followSource(props.controls.catalogue.catalogue, (catalogue) => catalogue.foundOffer);
  const shownOffer = createMemo<CatalogueOffer | undefined>((shown) => {
    const chosenId = chosen()?.offer.offerId;
    if (shown?.id === chosenId) return shown;
    const offer = foundOffer();
    return offer?.id === chosenId ? offer : undefined;
  });
  const page = createMemo(() => ({ ...SEARCH_PAGE, id: chosen()?.node.pageId ?? 0 }));
  const carry = createOfferPuller({ page: SEARCH_PAGE, controls: props.controls }, (offer) => offer, shownOffer);
  let awaitedOfferId: number | undefined;
  const choose = (found: SearchedOffer): void => {
    awaitedOfferId = undefined;
    setChosen(found);
    props.controls.catalogue.commands.requestOffer(found.offer.offerId);
  };
  const pull = (found: SearchedOffer): void => {
    const foundChoice = shownOffer();
    if (foundChoice?.id === found.offer.offerId) {
      carry(foundChoice);
      return;
    }
    choose(found);
    awaitedOfferId = found.offer.offerId;
  };
  createEffect(shownOffer, (offer) => {
    if (!offer || offer.id !== awaitedOfferId) return;
    awaitedOfferId = undefined;
    carry(offer);
  });
  return { chosen, shownOffer, page, carry, choose, pull };
};

export const SearchResults = (props: SearchResultsProps) => {
  const { carry, choose, chosen, page, pull, shownOffer } = createOfferChoice(props);
  return (
    <div class={styles['browser']}>
      <SearchedPreview offer={shownOffer()} controls={props.controls} onPull={carry} />
      <div class={styles['offers']} data-bare>
        <Well>
          <VirtualGrid entries={props.offers} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(found) => (
              <IconCell
                title={found().offer.title}
                label={found().offer.title}
                iconUrl={found().offer.iconUrl}
                isSelected={found() === chosen()}
                onSelect={() => choose(found())}
                onPull={() => pull(found())}
              />
            )}
          </VirtualGrid>
        </Well>
      </div>
      <OfferFooter page={page()} offer={shownOffer()} controls={props.controls} groupChoice={undefined} />
    </div>
  );
};
