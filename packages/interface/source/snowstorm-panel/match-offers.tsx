import type { MatchOffer } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { describeShortage } from '../describe-shortage.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './match-offers.module.css';

interface MatchOffersProps {
  readonly controls: SnowstormControls;
  readonly matchesLeft: number;
  readonly offers: readonly MatchOffer[];
}

const describeOffer = ({ matchCount }: MatchOffer): string => (matchCount ? `${matchCount} games` : 'More games');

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
          aria-label={`Buy ${describeOffer(offer())}`}
          onClick={() => props.onChoose(offer())}
        >
          <span
            class={styles['picture']}
            style={{
              '--picture': `var(--icon-matches-${offer().matchCount ?? 0})`,
              '--hover-picture': `var(--icon-matches-${offer().matchCount ?? 0}-hover)`,
            }}
          >
            {describeOffer(offer())}
          </span>
        </button>
      )}
    </For>
  </div>
);

export const MatchOffers = (props: MatchOffersProps) => {
  const readText = useWindowTexts();
  const { commands, shop } = props.controls;
  const [chosen, setChosen] = createSignal<MatchOffer>();
  const { ask, cancel, notice, send, stage } = createPurchaseConfirmation(shop.catalogue, {
    successNotice: 'Bought. Have fun!',
  });
  const choose = (offer: MatchOffer): void => {
    if (stage() === 'waiting') return;
    cancel();
    setChosen(offer);
    ask(describeShortage(readText, shop.purse, offer));
  };
  return (
    <section class={styles['offers']} aria-label="Games">
      <p class={styles['label']}>
        <span>
          {readText('snowwar.games_left')} <b class={styles['number']}>{props.matchesLeft}</b>
        </span>
        <output>{notice() || readText('snowwar.buy_more_games')}</output>
      </p>
      <Show
        when={stage() !== 'choosing' && chosen()}
        fallback={<OfferChoices offers={props.offers} onChoose={choose} />}
      >
        {(offer) => (
          <div class={styles['choices']}>
            {describeOffer(offer())} for <PriceTag price={offer()} locateImage={shop.locateImage} />
            <ConfirmationButtons
              title="Buy"
              confirmation={{ stage, cancel }}
              onStart={() => ask()}
              onConfirm={() => send(() => commands.buyMatches(offer().id))}
            />
          </div>
        )}
      </Show>
    </section>
  );
};
