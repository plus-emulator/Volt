import type { TargetedOffer } from '@volt/world';
import { Show } from 'solid-js';
import { createOfferClock } from '../targeted-offer-bar/create-offer-clock.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './targeted-offer-panel.module.css';

const TIME_PLACE = '%timeleft%';

export const OfferTimer = (props: { readonly offer: TargetedOffer }) => {
  const readText = useWindowTexts();
  const timeLeft = createOfferClock(() => props.offer, readText);
  const words = () => readText('targeted.offer.timeleft').split(TIME_PLACE);
  return (
    <Show when={props.offer.endsAt}>
      <p class={styles['timer']}>
        {words()[0]}
        <strong class={styles['time']}>{timeLeft()}</strong>
        {words()[1]}
      </p>
    </Show>
  );
};
