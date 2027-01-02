import type { HotelPromotion } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { createTimedHold } from '../create-timed-hold.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { isPageStill } from '../is-page-still.ts';
import { loadPanelArt } from '../panel-art.ts';
import { readPlainText } from '../read-plain-text.ts';
import { WidgetHeading } from '../widget-heading/widget-heading.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PromotionArticle } from './promotion-article.tsx';
import styles from './promotion-browser.module.css';

interface PromotionBrowserProps {
  readonly promotions: readonly HotelPromotion[];
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links' | 'locateImage'>;
}

const FADE_MILLISECONDS = 500;
const MOST_PROMOTIONS = 10;

const [chosenId, choose] = createSignal<number>();

const holdEarlier = (
  shown: HotelPromotion | undefined,
  latest: HotelPromotion | undefined,
): HotelPromotion | undefined => (shown?.id === latest?.id || isPageStill() ? undefined : shown);

export const PromotionBrowser = (props: PromotionBrowserProps) => {
  loadPanelArt('hotel-view');
  const readText = useWindowTexts();
  const chosen = createMemo(() => props.promotions.find(({ id }) => id === chosenId()) ?? props.promotions[0]);
  const { isHeld: isLeaving, shown } = createTimedHold(chosen, holdEarlier, () => FADE_MILLISECONDS);
  return (
    <section class={styles['browser']} aria-label={readText('landing.view.promo.article.header')}>
      <WidgetHeading title={readText('landing.view.promo.article.header')} />
      <Show when={shown()}>
        {(promotion) => (
          <div class={styles['shown']} data-is-leaving={isLeaving() ? '' : undefined}>
            <PromotionArticle promotion={promotion()} controls={props.controls} />
          </div>
        )}
      </Show>
      <Show when={props.promotions.length > 1}>
        <div class={styles['choices']}>
          <For each={props.promotions.slice(0, MOST_PROMOTIONS)}>
            {({ id, title }) => (
              <button
                class={styles['choice']}
                type="button"
                title={readPlainText(title)}
                aria-label={readPlainText(title)}
                aria-pressed={id === shown()?.id ? 'true' : 'false'}
                onClick={() => choose(id)}
              />
            )}
          </For>
        </div>
      </Show>
    </section>
  );
};
