import type { CataloguePage } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PageText } from './page-text.tsx';
import { ROOM_BUNDLE_LAYOUT, RoomBundlePage } from './room-bundle-page.tsx';
import { FrontPage } from './front-page.tsx';
import { GroupFrontPage } from './group-front-page.tsx';
import { NOTES_LAYOUTS, NotesPage } from './notes-page.tsx';
import { GROUP_OFFER_LAYOUTS, GroupOfferBrowser } from './group-offer-browser.tsx';
import { OfferBrowser } from './offer-browser.tsx';
import styles from './page-content.module.css';
import { PetOrder } from './pet-order.tsx';
import { TROPHIES_LAYOUT, TrophiesPage } from './trophies-page.tsx';
import { SERVICE_LAYOUTS, ServicePage } from './service-page.tsx';

interface PageContentProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly onOpenLink: (link: string) => void;
}

const GROUP_FOUNDING_LAYOUT = 'guild_frontpage';
const PET_LAYOUT = 'pets';
const FRONT_PAGE_LAYOUTS = new Set(['frontpage', 'frontpage4', 'frontpage_featured']);

const BODY_TEXT_LAYOUTS = new Set([
  'builders_club_addons',
  'builders_club_frontpage',
  'builders_club_loyalty',
  TROPHIES_LAYOUT,
]);

const isLoneArticle = ({ layout, offers, texts }: CataloguePage): boolean =>
  offers.length === 0 &&
  !FRONT_PAGE_LAYOUTS.has(layout) &&
  !SERVICE_LAYOUTS.has(layout) &&
  !texts.slice(1).some(Boolean);

const hasBodyText = (page: CataloguePage): boolean =>
  isLoneArticle(page) || FRONT_PAGE_LAYOUTS.has(page.layout) || BODY_TEXT_LAYOUTS.has(page.layout);

export const findHeaderText = (page: CataloguePage): string => (hasBodyText(page) ? '' : (page.texts[0] ?? ''));

const findArticleText = (page: CataloguePage): string =>
  page.texts
    .slice(isLoneArticle(page) ? 0 : 1)
    .filter(Boolean)
    .join('\n\n');

export const PageContent = (props: PageContentProps) => {
  const petOffer = () => (props.page.layout === PET_LAYOUT ? props.page.offers[0] : undefined);
  const roomBundleOffer = () => (props.page.layout === ROOM_BUNDLE_LAYOUT ? props.page.offers[0] : undefined);
  return (
    <Switch>
      <Match when={FRONT_PAGE_LAYOUTS.has(props.page.layout)}>
        <FrontPage page={props.page} controls={props.controls} onOpenLink={props.onOpenLink} />
      </Match>
      <Match when={SERVICE_LAYOUTS.has(props.page.layout)}>
        <ServicePage page={props.page} controls={props.controls} />
      </Match>
      <Match when={petOffer()} keyed>
        {(offer) => <PetOrder page={props.page} offer={offer} controls={props.controls} />}
      </Match>
      <Match when={roomBundleOffer()} keyed>
        {(offer) => <RoomBundlePage page={props.page} offer={offer} controls={props.controls} />}
      </Match>
      <Match when={GROUP_OFFER_LAYOUTS.has(props.page.layout)}>
        <GroupOfferBrowser page={props.page} controls={props.controls} />
      </Match>
      <Match when={props.page.layout === TROPHIES_LAYOUT && props.page.offers.length > 0}>
        <TrophiesPage page={props.page} controls={props.controls} />
      </Match>
      <Match when={props.page.offers.length > 0}>
        <OfferBrowser page={props.page} controls={props.controls} />
      </Match>
      <Match when={props.page.layout === GROUP_FOUNDING_LAYOUT}>
        <GroupFrontPage page={props.page} controls={props.controls} />
      </Match>
      <Match when={NOTES_LAYOUTS.has(props.page.layout)}>
        <NotesPage page={props.page} controls={props.controls} />
      </Match>
      <Match when={true}>
        <article class={styles['article']}>
          <Show when={props.page.images[1]}>
            {(image) => <img src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />}
          </Show>
          <p class={styles['text']}>
            <PageText markup={findArticleText(props.page)} links={props.controls.links} />
          </p>
        </article>
      </Match>
    </Switch>
  );
};
