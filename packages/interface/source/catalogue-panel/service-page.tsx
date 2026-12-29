import type { CataloguePage } from '@volt/world';
import { lazy, Match, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';

const ClubPage = lazy(() => import('../club/club-page.tsx'), { export: 'ClubPage' });
const ClubGiftsPage = lazy(() => import('../club/club-gifts-page.tsx'), { export: 'ClubGiftsPage' });
const MarketPage = lazy(() => import('../marketplace/market-page.tsx'), { export: 'MarketPage' });
const OwnOffersPage = lazy(() => import('../marketplace/own-offers-page.tsx'), { export: 'OwnOffersPage' });
const RecyclerPage = lazy(() => import('../recycler/recycler-page.tsx'), { export: 'RecyclerPage' });
const RecyclerPrizesPage = lazy(() => import('../recycler/recycler-prizes-page.tsx'), {
  export: 'RecyclerPrizesPage',
});
const RoomEventPage = lazy(() => import('../room-event/room-event-page.tsx'), { export: 'RoomEventPage' });

const SERVICE_LAYOUTS = new Set([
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

export const hasServicePage = ({ layout }: CataloguePage): boolean => SERVICE_LAYOUTS.has(layout);

export const ServicePage = (props: ServicePageProps) => (
  <Switch>
    <Match when={props.page.layout === 'vip_buy' || props.page.layout === 'club_buy'}>
      <ClubPage page={props.page} controls={props.controls} />
    </Match>
    <Match when={props.page.layout === 'club_gifts'}>
      <ClubGiftsPage controls={props.controls} />
    </Match>
    <Match when={props.page.layout === 'marketplace'}>
      <MarketPage controls={props.controls.market} />
    </Match>
    <Match when={props.page.layout === 'marketplace_own_items'}>
      <OwnOffersPage controls={props.controls.market} />
    </Match>
    <Match when={props.page.layout === 'recycler'}>
      <RecyclerPage controls={props.controls} />
    </Match>
    <Match when={props.page.layout === 'recycler_prizes'}>
      <RecyclerPrizesPage controls={props.controls.recycling} />
    </Match>
    <Match when={props.page.layout === 'roomads' && props.page.offers[0]} keyed>
      {(offer) => <RoomEventPage page={props.page} offer={offer} controls={props.controls} />}
    </Match>
  </Switch>
);
