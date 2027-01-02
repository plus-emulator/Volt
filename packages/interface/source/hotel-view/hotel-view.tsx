import { Loading, onSettled, Show } from 'solid-js';
import type { NewsKind } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { NewsColors } from '../hotel-news-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { BonusRareCard } from './bonus-rare-card.tsx';
import styles from './hotel-view.module.css';
import { hasFreshPromotions, notePromotionRequest } from './promotion-age.ts';
import { PromotionBrowser } from './promotion-browser.tsx';
import { Reception } from './reception.tsx';

interface HotelViewProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'hotelNews' | 'links' | 'locateImage' | 'player'>;
}

const NO_PLACE = {};
const OFFICIAL_COLORS: NewsColors = { textColor: '#000000', etchingColor: '#ffffff', etchingSide: 'bottom' };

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
    if (hasFreshPromotions()) return;
    notePromotionRequest();
    news.commands.requestHotelPromotions();
  });
  return (
    <main
      style={{
        '--news-text': colors.textColor,
        '--news-etching': colors.etchingColor,
        '--news-etching-y': colors.etchingSide === 'top' ? '-0.0625rem' : '0.0625rem',
      }}
    >
      <Show
        when={hasOwnReception()}
        fallback={<Reception player={props.controls.player} locateImage={props.controls.locateImage} />}
      >
        <div class={styles['reception']}>
          <PlacedParts parts={contributions.parts.reception} place={NO_PLACE} />
        </div>
      </Show>
      <div class={styles['content']} data-has-own-reception={hasOwnReception() ? '' : undefined}>
        <PlacedParts parts={contributions.parts.hotelView} place={NO_PLACE} />
        <Loading>
          <Show when={isShown('bonusRare') && bonusRare()}>
            {(shown) => <BonusRareCard bonusRare={shown()} controls={props.controls} />}
          </Show>
        </Loading>
        <Show when={isShown('promotions') && promotions().length > 0}>
          <PromotionBrowser promotions={promotions()} controls={props.controls} />
        </Show>
      </div>
    </main>
  );
};
