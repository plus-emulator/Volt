import { Loading, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { NewsColors } from '../hotel-news-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { BonusRareCard } from './bonus-rare-card.tsx';
import styles from './hotel-view.module.css';
import { hasFreshPromotions, notePromotionRequest } from './promotion-age.ts';
import { LimitedReleaseCard } from './limited-release-card.tsx';
import { PromotionBrowser } from './promotion-browser.tsx';
import { Reception } from './reception.tsx';

interface HotelViewProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'hotelNews' | 'links' | 'locateImage' | 'player'>;
}

const NO_PLACE = {};
const OFFICIAL_COLORS: NewsColors = { textColor: '#000000', etchingColor: '#ffffff', etchingSide: 'bottom' };

export const HotelView = (props: HotelViewProps) => {
  const { hotelNews: news } = props.controls;
  const promotions = followSource(news.hotelNews, (hotelNews) => hotelNews.promotions);
  const bonusRare = followSource(news.hotelNews, (hotelNews) => hotelNews.bonusRare);
  const limitedRelease = followSource(news.hotelNews, (hotelNews) => hotelNews.limitedRelease);
  const colors = news.colors ?? OFFICIAL_COLORS;
  onSettled(() => {
    news.commands.requestBonusRare();
    news.commands.requestLimitedRelease();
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
      <Reception player={props.controls.player} locateImage={props.controls.locateImage} />
      <div class={styles['content']}>
        <PlacedParts parts={props.controls.contributions.parts.hotelView} place={NO_PLACE} />
        <Loading>
          <Show when={bonusRare()}>{(shown) => <BonusRareCard bonusRare={shown()} controls={props.controls} />}</Show>
        </Loading>
        <Show when={limitedRelease()}>
          {(release) => <LimitedReleaseCard release={release()} controls={props.controls} />}
        </Show>
        <Show when={promotions().length > 0}>
          <PromotionBrowser promotions={promotions()} controls={props.controls} />
        </Show>
      </div>
    </main>
  );
};
