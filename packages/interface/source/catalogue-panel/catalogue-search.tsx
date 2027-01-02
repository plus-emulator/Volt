import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueNode, CatalogueOffer, CataloguePage } from '@volt/world';
import { createEffect, createMemo, createSignal, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './offer-browser.module.css';
import type { CatalogueSearch } from './create-catalogue-search.ts';
import { createOfferPuller } from './create-offer-puller.ts';
import { OfferFooter } from './offer-footer.tsx';
import { OfferPreview } from './offer-preview.tsx';
import { PageContent } from './page-content.tsx';
import { PageHeader } from './page-header.tsx';
import headerStyles from './page-header.module.css';
import type { SearchedOffer } from './search-catalogue.ts';

const CELL_SIZE = IS_TOUCH ? 44 : 39;
const SEARCH_LAYOUT = 'default_3x3';

interface SearchHeaderProps {
  readonly needle: string;
  readonly count: number;
  readonly locateImage: (path: string) => string;
}

const SearchHeader = (props: SearchHeaderProps) => {
  const readText = useWindowTexts();
  return (
    <header class={headerStyles['header']}>
      <img
        class={headerStyles['backdrop']}
        src={props.locateImage('catalogue/catalog_header_roombuilder.gif')}
        alt=""
      />
      <span class={headerStyles['icon']}>
        <ArtIcon name="pen" title="" />
      </span>
      <h3 class={headerStyles['title']}>{readText('catalog.search.header')}</h3>
      <p class={headerStyles['text']}>
        <StyledText name="catalog.search.results" values={{ count: props.count, needle: props.needle }} />
      </p>
    </header>
  );
};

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

const placeOnPage = (pageId: number): CataloguePage => ({
  id: pageId,
  layout: SEARCH_LAYOUT,
  images: [],
  texts: [],
  offers: [],
  chosenOfferId: -1,
  promotions: [],
});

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

const followChoice = (props: SearchResultsProps) => {
  const [chosen, setChosen] = createSignal<SearchedOffer | undefined>((previous) =>
    props.offers.find(({ offerId }) => offerId === previous?.offerId),
  );
  const foundOffer = followSource(props.controls.catalogue.catalogue, (catalogue) => catalogue.foundOffer);
  const shownOffer = createMemo<CatalogueOffer | undefined>((shown) => {
    const chosenId = chosen()?.offerId;
    if (shown?.id === chosenId) return shown;
    const offer = foundOffer();
    return offer?.id === chosenId ? offer : undefined;
  });
  const page = createMemo(() => placeOnPage(chosen()?.node.pageId ?? 0));
  const carry = createOfferPuller(
    {
      get page() {
        return page();
      },
      controls: props.controls,
    },
    (offer) => offer,
    shownOffer,
  );
  let awaitedOfferId: number | undefined;
  const choose = (offer: SearchedOffer): void => {
    awaitedOfferId = undefined;
    setChosen(offer);
    props.controls.catalogue.commands.requestOffer(offer.offerId);
  };
  const pull = (offer: SearchedOffer): void => {
    const foundChoice = shownOffer();
    if (foundChoice?.id === offer.offerId) {
      carry(foundChoice);
      return;
    }
    choose(offer);
    awaitedOfferId = offer.offerId;
  };
  createEffect(shownOffer, (offer) => {
    if (!offer || offer.id !== awaitedOfferId) return;
    awaitedOfferId = undefined;
    carry(offer);
  });
  return { chosen, shownOffer, page, carry, choose, pull };
};

const SearchResults = (props: SearchResultsProps) => {
  const { carry, choose, chosen, page, pull, shownOffer } = followChoice(props);
  return (
    <div class={styles['browser']}>
      <SearchedPreview offer={shownOffer()} controls={props.controls} onPull={carry} />
      <div class={styles['offers']} data-bare>
        <Well>
          <VirtualGrid entries={props.offers} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(offer) => (
              <IconCell
                title={offer().title}
                label={offer().title}
                iconUrl={offer().iconUrl}
                isSelected={offer() === chosen()}
                onSelect={() => choose(offer())}
                onPull={() => pull(offer())}
              />
            )}
          </VirtualGrid>
        </Well>
      </div>
      <OfferFooter page={page()} offer={shownOffer()} controls={props.controls} groupChoice={undefined} />
    </div>
  );
};

interface SearchOrPageProps {
  readonly search: CatalogueSearch;
  readonly page: CataloguePage;
  readonly controls: HotelControls;
}

export const ShownHeader = (props: SearchOrPageProps & { readonly node: CatalogueNode | undefined }) => (
  <Show
    when={props.search.isShown()}
    fallback={
      <PageHeader
        page={props.page}
        node={props.node}
        links={props.controls.links}
        warehouse={props.controls.catalogue.warehouse}
        locateImage={props.controls.locateImage}
      />
    }
  >
    <Loading>
      <SearchHeader
        needle={props.search.needle()}
        count={props.search.result().offers.length}
        locateImage={props.controls.locateImage}
      />
    </Loading>
  </Show>
);

export const ShownContent = (props: SearchOrPageProps & { readonly onOpenLink: (link: string) => void }) => (
  <Show
    when={props.search.isShown()}
    fallback={
      <Show when={props.page} keyed>
        {(openedPage) => <PageContent page={openedPage} controls={props.controls} onOpenLink={props.onOpenLink} />}
      </Show>
    }
  >
    <SearchResults offers={props.search.result().offers} controls={props.controls} />
  </Show>
);
