import { type Element as SolidElement, Errored, lazy, Loading, onSettled, Show } from 'solid-js';
import type { NewsKind } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { NewsColors } from '../hotel-news-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { BonusRareCard } from './bonus-rare-card.tsx';
import styles from './hotel-view.module.css';
import { hasFreshPromotions, notePromotionRequest } from './promotion-age.ts';
import { OpenLimitedRelease } from './open-limited-release.tsx';
import { PromotionBrowser } from './promotion-browser.tsx';
import { Reception } from './reception.tsx';

const CampaignSlots = lazy(() => import('../campaign-widgets/campaign-slots.tsx'), { export: 'CampaignSlots' });

interface HotelViewProps {
  readonly controls: Pick<
    HotelControls,
    'badges' | 'campaigns' | 'contributions' | 'hotelNews' | 'links' | 'locateImage' | 'player' | 'profile' | 'progress'
  >;
}

const NO_PLACE = {};
const OFFICIAL_COLORS: NewsColors = {
  textColor: '#000000',
  etchingColor: '#ffffff',
  etchingSide: 'bottom',
};

const ChosenReception = (props: HotelViewProps & { readonly hasOwn: boolean }) => (
  <Show
    when={props.hasOwn}
    fallback={<Reception player={props.controls.player} locateImage={props.controls.locateImage} />}
  >
    <div class={styles['reception']}>
      <PlacedParts parts={props.controls.contributions.parts.reception} place={NO_PLACE} />
    </div>
  </Show>
);

const CampaignNews = (props: HotelViewProps & { readonly showPromotions: () => SolidElement }) => (
  <Show when={props.controls.campaigns.hasWidgets} fallback={props.showPromotions()}>
    <Errored
      fallback={(error) => {
        reportError(error());
        return props.showPromotions();
      }}
    >
      <Loading fallback={props.showPromotions()}>
        <CampaignSlots controls={props.controls}>{props.showPromotions()}</CampaignSlots>
      </Loading>
    </Errored>
  </Show>
);

export const HotelView = (props: HotelViewProps) => {
  const { contributions, hotelNews: news } = props.controls;
  const promotions = followSource(news.hotelNews, (hotelNews) => hotelNews.promotions);
  const bonusRare = followSource(news.hotelNews, (hotelNews) => hotelNews.bonusRare);
  const hasOwnReception = followSource(contributions.parts.reception, ({ entries }) => entries.length > 0);
  const hiddenNews = followSource(contributions.hiddenNews, ({ entries }) => entries);
  const isShown = (kind: NewsKind): boolean => hiddenNews().every((hidden) => hidden.kind !== kind);
  const colors = news.colors ?? OFFICIAL_COLORS;
  onSettled(() => {
    news.commands.requestBonusRare();
    news.commands.requestLimitedRelease();
    if (hasFreshPromotions()) return;
    notePromotionRequest();
    news.commands.requestHotelPromotions();
  });
  const showPromotions = () => (
    <Show when={isShown('promotions') && promotions().length > 0}>
      <PromotionBrowser promotions={promotions()} controls={props.controls} />
    </Show>
  );
  return (
    <main
      style={{
        '--news-text': colors.textColor,
        '--news-etching': colors.etchingColor,
        '--news-etching-y': colors.etchingSide === 'top' ? '-0.0625rem' : '0.0625rem',
      }}
    >
      <ChosenReception controls={props.controls} hasOwn={hasOwnReception()} />
      <div
        class={styles['content']}
        data-has-widgets={props.controls.campaigns.hasWidgets ? '' : undefined}
        data-has-own-reception={hasOwnReception() ? '' : undefined}
      >
        <PlacedParts parts={contributions.parts.hotelView} place={NO_PLACE} />
        <Loading>
          <Show when={isShown('bonusRare') && bonusRare()}>
            {(shown) => <BonusRareCard bonusRare={shown()} controls={props.controls} />}
          </Show>
        </Loading>
        <OpenLimitedRelease controls={props.controls} />
        <CampaignNews controls={props.controls} showPromotions={showPromotions} />
      </div>
    </main>
  );
};
