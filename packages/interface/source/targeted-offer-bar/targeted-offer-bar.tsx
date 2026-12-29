import { onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import styles from './targeted-offer-bar.module.css';

export const TargetedOfferBar = (props: { readonly controls: Pick<CatalogueControls, 'locateImage' | 'targeted'> }) => {
  const { commands, targetedOffers } = props.controls.targeted;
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
            {(path) => <img class={styles['image']} src={props.controls.locateImage(path())} alt="" />}
          </Show>
          <span class={styles['title']}>{shown().title}</span>
        </button>
      )}
    </Show>
  );
};
