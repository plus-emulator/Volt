import { lazy, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';

const TargetedOfferPanel = lazy(() => import('../targeted-offer-panel/targeted-offer-panel.tsx'), {
  export: 'TargetedOfferPanel',
});

export const OpenTargetedOffer = (props: {
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage' | 'purse' | 'targetedOffers'>;
}) => {
  const offer = followSource(props.controls.targetedOffers.targetedOffers, (source) => source.offer);
  const openOffer = () => (offer()?.isMinimized ? undefined : offer());
  return (
    <Show when={openOffer()?.id} keyed>
      <LoadedPanel when={openOffer()}>
        {(shown) => <TargetedOfferPanel offer={shown()} controls={props.controls} />}
      </LoadedPanel>
    </Show>
  );
};
