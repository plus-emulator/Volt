import { onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';
import styles from './targeted-offer-bar.module.css';

interface TargetedOfferBarProps {
  readonly controls: TargetedOfferControls;
  readonly locateImage: CatalogueControls['locateImage'];
}

export const TargetedOfferBar = (props: TargetedOfferBarProps) => {
  const { commands, targetedOffers } = props.controls;
  const offer = followSource(targetedOffers, (source) => source.offer);
  onSettled(commands.request);
  return (
    <Show when={offer()}>
      {(shown) => (
        <button
          class={styles['bar']}
          type="button"
          aria-pressed={shown().isMinimized ? 'false' : 'true'}
          onClick={() => commands.minimize(!shown().isMinimized)}
        >
          <Show when={shown().imagePath}>
            {(path) => <img class={styles['image']} src={props.locateImage(path())} alt="" />}
          </Show>
          <span class={styles['title']}>{shown().title}</span>
        </button>
      )}
    </Show>
  );
};
