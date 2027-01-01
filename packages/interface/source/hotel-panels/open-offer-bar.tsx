import { lazy, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const TargetedOfferBar = lazy(() => import('../targeted-offer-bar/targeted-offer-bar.tsx'), {
  export: 'TargetedOfferBar',
});

export const OpenOfferBar = (props: { readonly controls: CatalogueControls }) => {
  const { commands, targetedOffers } = props.controls.targeted;
  const offer = followSource(targetedOffers, (source) => source.offer);
  onSettled(commands.request);
  return (
    <LoadedPanel when={offer()?.isMinimized && offer()}>
      {(shown) => (
        <TargetedOfferBar offer={shown()} controls={props.controls.targeted} locateImage={props.controls.locateImage} />
      )}
    </LoadedPanel>
  );
};
