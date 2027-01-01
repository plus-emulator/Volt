import type { MatchOffer } from '@volt/world';
import { type Element as SolidElement, createSignal, Show } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage } from '../catalogue-panel/create-shortage.ts';
import { PurchaseQuestion } from '../catalogue-panel/purchase-question.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';

interface MatchPurchaseProps {
  readonly controls: Pick<HotelControls, 'catalogue' | 'locateImage' | 'purse' | 'snowstorm'>;
  readonly children: (choose: (offer: MatchOffer) => void) => SolidElement;
}

export const describeMatchOffer = ({ matchCount }: MatchOffer): string =>
  matchCount ? `${matchCount} games` : 'More games';

export const MatchPurchase = (props: MatchPurchaseProps) => {
  const { catalogue, locateImage, purse } = props.controls;
  const { commands } = props.controls.snowstorm;
  const [chosen, setChosen] = createSignal<MatchOffer>();
  const { canPay, ...shortage } = createShortage(purse);
  const { ask, cancel, notice, send, stage } = createPurchaseConfirmation(catalogue.catalogue);
  const choose = (offer: MatchOffer): void => {
    if (!canPay(offer)) return;
    setChosen(offer);
    ask();
  };
  return (
    <>
      {props.children(choose)}
      <Show when={stage() !== 'choosing' && chosen()}>
        {(offer) => (
          <PurchaseQuestion
            purchase={{ stage, cancel }}
            summary={{
              title: describeMatchOffer(offer()),
              price: offer(),
              artName: `matches-${offer().matchCount ?? 0}`,
            }}
            locateImage={locateImage}
            onConfirm={() => send(() => commands.buyMatches(offer().id))}
          />
        )}
      </Show>
      <ShortageCard purchase={shortage} />
      <Show when={notice()}>{(refusal) => <PlainAlert text={refusal()} onClose={cancel} />}</Show>
    </>
  );
};
