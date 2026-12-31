import type { MatchOffer } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage } from '../catalogue-panel/create-shortage.ts';
import { PurchaseQuestion } from '../catalogue-panel/purchase-question.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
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
  const { canPay, ...shortage } = createShortage(shop.purse);
  const { ask, cancel, notice, send, stage } = createPurchaseConfirmation(shop.catalogue);
  const choose = (offer: MatchOffer): void => {
    if (!canPay(offer)) return;
    setChosen(offer);
    ask();
  };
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
      <OfferChoices offers={props.offers} onChoose={choose} />
      <Show when={stage() !== 'choosing' && chosen()}>
        {(offer) => (
          <PurchaseQuestion
            purchase={{ stage, cancel }}
            summary={{ title: describeOffer(offer()), price: offer(), artName: `matches-${offer().matchCount ?? 0}` }}
            locateImage={shop.locateImage}
            onConfirm={() => send(() => commands.buyMatches(offer().id))}
          />
        )}
      </Show>
      <ShortageCard purchase={shortage} />
      <Show when={notice()}>{(refusal) => <PlainAlert text={refusal()} onClose={cancel} />}</Show>
    </section>
  );
};
