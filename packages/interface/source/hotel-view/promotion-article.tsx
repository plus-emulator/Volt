import type { HotelPromotion } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { readPlainText } from '../read-plain-text.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { PromotionButton } from './promotion-button.tsx';
import styles from './promotion-article.module.css';

interface PromotionArticleProps {
  readonly promotion: HotelPromotion;
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links' | 'locateImage'>;
}

export const PromotionArticle = (props: PromotionArticleProps) => (
  <article class={styles['article']}>
    <Show when={props.promotion.imagePath}>
      {(path) => <img class={styles['image']} src={props.controls.locateImage(path())} alt="" />}
    </Show>
    <div class={styles['story']}>
      <h3 class={styles['title']}>{readPlainText(props.promotion.title)}</h3>
      <p class={styles['text']}>
        <LinkedText markup={props.promotion.text} links={props.controls.links} />
      </p>
      <Show when={props.promotion.link}>
        {(link) => <PromotionButton link={link()} text={props.promotion.buttonText} controls={props.controls} />}
      </Show>
    </div>
  </article>
);
