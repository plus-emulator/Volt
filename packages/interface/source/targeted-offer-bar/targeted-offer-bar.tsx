import type { TargetedOffer } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createOfferClock } from './create-offer-clock.ts';
import { createOfferReader } from './create-offer-reader.ts';
import styles from './targeted-offer-bar.module.css';

interface TargetedOfferBarProps {
  readonly offer: TargetedOffer;
  readonly controls: TargetedOfferControls;
  readonly locateImage: CatalogueControls['locateImage'];
}

const DEFAULT_ICON = 'targetedoffers/offer_default_icon.png';

export const TargetedOfferBar = (props: TargetedOfferBarProps) => {
  const readText = useWindowTexts();
  const readOffer = () => props.offer;
  const readOfferText = createOfferReader(props.controls, readOffer);
  const timeLeft = createOfferClock(readOffer, readText);
  return (
    <button class={styles['bar']} type="button" onClick={() => props.controls.commands.minimize(false)}>
      <img class={styles['image']} src={props.locateImage(props.offer.iconPath || DEFAULT_ICON)} alt="" />
      <span class={styles['title']}>
        {readOfferText(props.offer.title)}
        <Show when={props.offer.endsAt}>
          <span>{readText('targeted.offer.minimized.timeleft', { timeleft: timeLeft() })}</span>
        </Show>
      </span>
    </button>
  );
};
