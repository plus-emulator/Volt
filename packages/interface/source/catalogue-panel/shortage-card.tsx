import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { OngoingPurchase } from './create-purchase.ts';

interface ShortageCardProps {
  readonly purchase: Pick<OngoingPurchase, 'shortCurrency' | 'dismissShortage'>;
}

export const ShortageCard = (props: ShortageCardProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.purchase.shortCurrency()}>
      {(name) => (
        <ModalCard
          title={readText('catalog.alert.notenough.activitypoints.title', { currencyname: name() })}
          text={readText('catalog.alert.notenough.activitypoints.description', { currencyname: name() })}
          onClose={props.purchase.dismissShortage}
        >
          {(close) => <PushButton onPress={close}>Close</PushButton>}
        </ModalCard>
      )}
    </Show>
  );
};
