import { lazy, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const TargetedOfferBar = lazy(() => import('../targeted-offer-bar/targeted-offer-bar.tsx'), {
  export: 'TargetedOfferBar',
});

export const OpenOfferBar = (props: { readonly controls: Pick<HotelControls, 'locateImage' | 'targetedOffers'> }) => {
  const { commands, targetedOffers } = props.controls.targetedOffers;
  const offer = followSource(targetedOffers, (source) => source.offer);
  onSettled(commands.request);
  return (
    <LoadedPanel when={offer()?.isMinimized && offer()}>
      {(shown) => (
        <TargetedOfferBar
          offer={shown()}
          controls={props.controls.targetedOffers}
          locateImage={props.controls.locateImage}
        />
      )}
    </LoadedPanel>
  );
};
