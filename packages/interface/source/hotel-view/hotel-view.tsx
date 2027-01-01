import type { Player } from '@volt/world';
import { Loading, onSettled, Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { BonusRareCard } from './bonus-rare-card.tsx';
import styles from './hotel-view.module.css';
import { hasFreshPromotions, notePromotionRequest } from './promotion-age.ts';
import { PromotionBrowser } from './promotion-browser.tsx';
import { readNewsColors } from './read-news-colors.ts';
import { Reception } from './reception.tsx';

interface HotelViewProps {
  readonly news: HotelNewsControls;
  readonly player: Player;
  readonly parts: ContributionList<PlacedPart<object>>;
}

const NO_PLACE = {};

export const HotelView = (props: HotelViewProps) => {
  const promotions = followSource(props.news.hotelNews, (hotelNews) => hotelNews.promotions);
  const bonusRare = followSource(props.news.hotelNews, (hotelNews) => hotelNews.bonusRare);
  const colors = readNewsColors(props.news.colors);
  onSettled(() => {
    props.news.requestBonusRare();
    if (hasFreshPromotions()) return;
    notePromotionRequest();
    props.news.requestPromotions();
  });
  return (
    <main
      class={styles['view']}
      style={{
        '--news-text': colors.textColor,
        '--news-etching': colors.etchingColor,
        '--news-etching-y': colors.etchingSide === 'top' ? '-0.0625rem' : '0.0625rem',
      }}
    >
      <Reception player={props.player} locateImage={props.news.locateImage} />
      <div class={styles['content']}>
        <PlacedParts parts={props.parts} place={NO_PLACE} />
        <Loading>
          <Show when={bonusRare()}>{(shown) => <BonusRareCard bonusRare={shown()} controls={props.news} />}</Show>
        </Loading>
        <Show when={promotions().length > 0}>
          <PromotionBrowser promotions={promotions()} controls={props.news} />
        </Show>
      </div>
    </main>
  );
};
