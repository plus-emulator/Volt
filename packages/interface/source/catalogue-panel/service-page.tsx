import type { CataloguePage } from '@volt/world';
import { lazy } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const BuildersClubFrontPage = lazy(() => import('../club/builders-club-front-page.tsx'), {
  export: 'BuildersClubFrontPage',
});
const BuildersClubPage = lazy(() => import('../club/builders-club-page.tsx'), { export: 'BuildersClubPage' });
const ClubPage = lazy(() => import('../club/club-page.tsx'), { export: 'ClubPage' });
const ClubGiftsPage = lazy(() => import('../club/club-gifts-page.tsx'), { export: 'ClubGiftsPage' });
const MarketPage = lazy(() => import('../marketplace/market-page.tsx'), { export: 'MarketPage' });
const OwnOffersPage = lazy(() => import('../marketplace/own-offers-page.tsx'), { export: 'OwnOffersPage' });
const RecyclerPage = lazy(() => import('../recycler/recycler-page.tsx'), { export: 'RecyclerPage' });
const RecyclerPrizesPage = lazy(() => import('../recycler/recycler-prizes-page.tsx'), {
  export: 'RecyclerPrizesPage',
});
const RoomEventPage = lazy(() => import('../room-event/room-event-page.tsx'), { export: 'RoomEventPage' });

export const SERVICE_LAYOUTS: ReadonlySet<string> = new Set([
  'builders_club_addons',
  'builders_club_frontpage',
  'builders_club_loyalty',
  'club_buy',
  'club_gifts',
  'vip_buy',
  'marketplace',
  'marketplace_own_items',
  'recycler',
  'recycler_prizes',
  'roomads',
]);

interface ServicePageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export const ServicePage = (props: ServicePageProps) => (
  <>
    <LoadedPanel when={props.page.layout === 'vip_buy' || props.page.layout === 'club_buy'}>
      <ClubPage page={props.page} controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'builders_club_frontpage'}>
      <BuildersClubFrontPage page={props.page} controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'builders_club_loyalty' || props.page.layout === 'builders_club_addons'}>
      <BuildersClubPage page={props.page} controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'club_gifts'}>
      <ClubGiftsPage controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'marketplace'}>
      <MarketPage controls={props.controls.market} links={props.controls.links} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'marketplace_own_items'}>
      <OwnOffersPage controls={props.controls.market} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'recycler'}>
      <RecyclerPage controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'recycler_prizes'}>
      <RecyclerPrizesPage controls={props.controls} />
    </LoadedPanel>
    <LoadedPanel when={props.page.layout === 'roomads' && props.page.offers[0]} isKeyed>
      {(offer) => <RoomEventPage page={props.page} offer={offer()} controls={props.controls} />}
    </LoadedPanel>
  </>
);
