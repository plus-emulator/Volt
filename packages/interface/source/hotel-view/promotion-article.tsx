import type { HotelPromotion } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { readPlainText } from '../read-plain-text.ts';
import { isWebAddress } from '../is-web-address.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { WebLink } from '../push-button/web-link.tsx';
import styles from './promotion-article.module.css';

interface PromotionArticleProps {
  readonly promotion: HotelPromotion;
  readonly controls: Pick<HotelControls, 'links' | 'locateImage'>;
}

export const PromotionArticle = (props: PromotionArticleProps) => {
  const buttonText = () => props.promotion.buttonText || 'Read more';
  return (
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
          {(link) => (
            <Show
              when={isWebAddress(link())}
              fallback={<PushButton onPress={() => props.controls.links.follow(link())}>{buttonText()}</PushButton>}
            >
              <WebLink address={link()}>{buttonText()}</WebLink>
            </Show>
          )}
        </Show>
      </div>
    </article>
  );
};
