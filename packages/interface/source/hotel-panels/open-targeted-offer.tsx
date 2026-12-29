import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';

const TargetedOfferPanel = lazy(() => import('../targeted-offer-panel/targeted-offer-panel.tsx'), {
  export: 'TargetedOfferPanel',
});

export const OpenTargetedOffer = (props: { readonly controls: CatalogueControls }) => {
  const offer = followSource(props.controls.targeted.targetedOffers, (source) => source.offer);
  const openOffer = () => (offer()?.isMinimized ? undefined : offer());
  return (
    <Show when={openOffer()?.id} keyed>
      <Show when={openOffer()}>
        {(shown) => (
          <LoadedPanel>
            <TargetedOfferPanel offer={shown()} controls={props.controls} />
          </LoadedPanel>
        )}
      </Show>
    </Show>
  );
};
