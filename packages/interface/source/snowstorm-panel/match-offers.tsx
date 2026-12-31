import type { MatchOffer } from '@volt/world';
import { For } from 'solid-js';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './match-offers.module.css';
import { describeMatchOffer, MatchPurchase } from './match-purchase.tsx';

interface MatchOffersProps {
  readonly controls: SnowstormControls;
  readonly matchesLeft: number;
  readonly offers: readonly MatchOffer[];
}

interface OfferChoicesProps {
  readonly offers: readonly MatchOffer[];
  readonly onChoose: (offer: MatchOffer) => void;
}

const OfferChoices = (props: OfferChoicesProps) => (
  <div class={styles['choices']}>
    <For each={props.offers} keyed={({ id }) => id}>
      {(offer) => (
        <button
          class={styles['offer']}
          type="button"
          aria-label={`Buy ${describeMatchOffer(offer())}`}
          onClick={() => props.onChoose(offer())}
        >
          <span
            class={styles['picture']}
            style={{
              '--picture': `var(--icon-matches-${offer().matchCount ?? 0})`,
              '--hover-picture': `var(--icon-matches-${offer().matchCount ?? 0}-hover)`,
            }}
          >
            {describeMatchOffer(offer())}
          </span>
        </button>
      )}
    </For>
  </div>
);

export const MatchOffers = (props: MatchOffersProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['offers']} aria-label="Games">
      <p class={styles['label']}>
        <span>
          {readText('snowwar.games_left')}{' '}
          <b class={styles['number']} data-empty={props.matchesLeft === 0 ? '' : undefined}>
            {props.matchesLeft}
          </b>
        </span>
        <span>{readText('snowwar.buy_more_games')}</span>
      </p>
      <MatchPurchase controls={props.controls}>
        {(choose) => <OfferChoices offers={props.offers} onChoose={choose} />}
      </MatchPurchase>
    </section>
  );
};
