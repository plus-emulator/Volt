import type { CatalogueNode, CataloguePage } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { CatalogueSearch } from './create-catalogue-search.ts';
import { PageContent } from './page-content.tsx';
import { PageHeader } from './page-header.tsx';
import { SearchHeader } from './search-header.tsx';
import { SearchResults } from './search-results.tsx';

interface SearchOrPageProps {
  readonly search: CatalogueSearch;
  readonly page: CataloguePage;
}

interface SearchOrPageHeaderProps extends SearchOrPageProps {
  readonly node: CatalogueNode | undefined;
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage'>;
}

interface SearchOrPageContentProps extends SearchOrPageProps {
  readonly controls: HotelControls;
  readonly onOpenLink: (link: string) => void;
}

export const SearchOrPageHeader = (props: SearchOrPageHeaderProps) => (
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

export const SearchOrPageContent = (props: SearchOrPageContentProps) => (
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
