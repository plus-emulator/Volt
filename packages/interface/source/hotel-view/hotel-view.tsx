import type { Player, RoomVisit } from '@volt/world';
import { Loading, onSettled, Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomView } from '../room-view.ts';
import { BonusRareCard } from './bonus-rare-card.tsx';
import { EntryRefusal } from './entry-refusal.tsx';
import styles from './hotel-view.module.css';
import { PromotionBrowser } from './promotion-browser.tsx';
import { Reception } from './reception.tsx';

interface HotelViewProps {
  readonly visit: RoomVisit;
  readonly news: HotelNewsControls;
  readonly player: Player;
  readonly parts: ContributionList<PlacedPart<object>>;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onEnterRoom: (roomId: number, password: string) => void;
}

const NO_PLACE = {};

export const HotelView = (props: HotelViewProps) => {
  const promotions = followSource(props.news.hotelNews, (hotelNews) => hotelNews.promotions);
  const bonusRare = followSource(props.news.hotelNews, (hotelNews) => hotelNews.bonusRare);
  onSettled(() => props.news.request());
  return (
    <main class={styles['view']}>
      <Reception player={props.player} loadFigureImage={props.loadFigureImage} locateImage={props.news.locateImage} />
      <div class={styles['content']}>
        <Show when={props.visit.refusal}>
          {(refusal) => (
            <EntryRefusal
              refusal={refusal()}
              onSubmitPassword={(password) => props.onEnterRoom(props.visit.roomId, password)}
            />
          )}
        </Show>
        <PlacedParts parts={props.parts} place={NO_PLACE} />
        <Loading>
          <Show when={bonusRare()}>
            {(shown) => <BonusRareCard bonusRare={shown()} describeRare={props.news.describeRare} />}
          </Show>
        </Loading>
        <Show when={promotions().length > 0}>
          <PromotionBrowser promotions={promotions()} controls={props.news} />
        </Show>
      </div>
    </main>
  );
};
