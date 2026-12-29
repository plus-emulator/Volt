import { lazy, onSettled, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';

const TargetedOfferPanel = lazy(() => import('../targeted-offer-panel/targeted-offer-panel.tsx'), {
  export: 'TargetedOfferPanel',
});

export const TargetedOfferButton = (props: { readonly controls: TargetedOfferControls }) => {
  const { commands, targetedOffers } = props.controls;
  const offer = followSource(targetedOffers, (source) => source.offer);
  onSettled(commands.request);
  return (
    <Show when={offer()}>
      {(shown) => (
        <PushButton isPressed={!shown().isMinimized} onPress={() => commands.minimize(!shown().isMinimized)}>
          Offer
        </PushButton>
      )}
    </Show>
  );
};

export const OpenTargetedOffer = (props: { readonly controls: CatalogueControls }) => {
  const offer = followSource(props.controls.targeted.targetedOffers, (source) => source.offer);
  const openOffer = () => (offer()?.isMinimized ? undefined : offer());
  return (
    <LoadedPanel>
      <Show when={openOffer()?.id} keyed>
        <Show when={openOffer()}>{(shown) => <TargetedOfferPanel offer={shown()} controls={props.controls} />}</Show>
      </Show>
    </LoadedPanel>
  );
};
