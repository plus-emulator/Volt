import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { OngoingPurchase } from './create-purchase.ts';

interface ShortageCardProps {
  readonly purchase: Pick<OngoingPurchase, 'shortCurrency' | 'dismissShortage'>;
}

export const ShortageCard = (props: ShortageCardProps) => (
  <Show when={props.purchase.shortCurrency()}>
    {(name) => (
      <ModalCard
        title={`Not enough ${name().charAt(0).toUpperCase()}${name().slice(1)}`}
        text={`Oops. It seems you don't have enough ${name()}!`}
        onClose={props.purchase.dismissShortage}
      >
        {(close) => <PushButton onPress={close}>Close</PushButton>}
      </ModalCard>
    )}
  </Show>
);
