import { Loading, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createOfferClock } from './create-offer-clock.ts';
import { createOfferReader } from './create-offer-reader.ts';
import styles from './targeted-offer-bar.module.css';

interface TargetedOfferBarProps {
  readonly controls: TargetedOfferControls;
  readonly locateImage: CatalogueControls['locateImage'];
}

const DEFAULT_ICON = 'targetedoffers/offer_default_icon.png';

export const TargetedOfferBar = (props: TargetedOfferBarProps) => {
  const { commands, targetedOffers } = props.controls;
  const readText = useWindowTexts();
  const offer = followSource(targetedOffers, (source) => source.offer);
  const readOfferText = createOfferReader(props.controls, offer);
  const timeLeft = createOfferClock(offer, readText);
  onSettled(commands.request);
  return (
    <Loading>
      <Show when={offer()}>
        {(shown) => (
          <button
            class={styles['bar']}
            type="button"
            aria-pressed={shown().isMinimized ? 'false' : 'true'}
            onClick={() => commands.minimize(!shown().isMinimized)}
          >
            <img class={styles['image']} src={props.locateImage(shown().iconPath || DEFAULT_ICON)} alt="" />
            <span class={styles['title']}>
              {readOfferText(shown().title)}
              <Show when={shown().endsAt}>
                <span>{readText('targeted.offer.minimized.timeleft', { timeleft: timeLeft() })}</span>
              </Show>
            </span>
          </button>
        )}
      </Show>
    </Loading>
  );
};
