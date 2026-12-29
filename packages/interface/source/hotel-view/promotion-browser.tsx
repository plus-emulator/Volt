import type { HotelPromotion } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import { PromotionArticle } from './promotion-article.tsx';
import styles from './promotion-browser.module.css';

interface PromotionBrowserProps {
  readonly promotions: readonly HotelPromotion[];
  readonly controls: HotelNewsControls;
}

export const PromotionBrowser = (props: PromotionBrowserProps) => {
  const [chosenId, choose] = createSignal<number>();
  const shown = () => props.promotions.find(({ id }) => id === chosenId()) ?? props.promotions[0];
  return (
    <section class={styles['browser']}>
      <h2 class={styles['header']}>What’s new?</h2>
      <Show when={props.promotions.length > 1}>
        <div class={styles['choices']}>
          <For each={props.promotions}>
            {({ id, title }) => (
              <button
                class={styles['choice']}
                type="button"
                title={title}
                aria-label={title}
                aria-pressed={id === shown()?.id ? 'true' : 'false'}
                onClick={() => choose(id)}
              />
            )}
          </For>
        </div>
      </Show>
      <Show when={shown()}>
        {(promotion) => <PromotionArticle promotion={promotion()} controls={props.controls} />}
      </Show>
    </section>
  );
};
