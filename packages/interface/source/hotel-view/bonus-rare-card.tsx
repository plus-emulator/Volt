import type { BonusRare } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import styles from './bonus-rare-card.module.css';

interface BonusRareCardProps {
  readonly bonusRare: BonusRare;
  readonly describeRare: HotelNewsControls['describeRare'];
}

export const BonusRareCard = (props: BonusRareCardProps) => {
  const description = createMemo(() => props.describeRare(props.bonusRare.className));
  return (
    <Show when={description()}>
      {(rare) => (
        <section class={styles['card']}>
          <img src={rare().iconUrl} alt="" />
          <div class={styles['offer']}>
            <h2 class={styles['title']}>
              {rare().title} every {props.bonusRare.credits} credits!
            </h2>
            <ProgressBar
              label="Credits bought for the bonus rare"
              progress={props.bonusRare.credits - props.bonusRare.creditsLeft}
              goal={props.bonusRare.credits}
            />
          </div>
        </section>
      )}
    </Show>
  );
};
