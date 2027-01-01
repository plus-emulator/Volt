import type { CameraPrices } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { PhotoOrder } from './create-photo-order.ts';
import styles from './photo-checkout.module.css';
import { PhotoPrice } from './photo-price.tsx';

interface PhotoOffersProps {
  readonly openPanel: HotelControls['openPanel'];
  readonly order: PhotoOrder;
  readonly prices: CameraPrices;
}

const PosterOffer = (props: PhotoOffersProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['offer']}>
      <strong class={styles['title']}>{readText('camera.purchase.header')}</strong>
      <PhotoPrice credits={props.prices.poster.credits} duckets={props.prices.poster.points} />
      <Show when={props.order.posterCount() > 0}>
        <span class={styles['bought']}>
          <strong>{readText('camera.purchase.count.info')}</strong>
          {props.order.posterCount()}
          <LinkButton onPress={() => props.openPanel('inventory')}>{readText('camera.open.inventory')}</LinkButton>
        </span>
      </Show>
      <div class={styles['order']}>
        <PushButton
          isMainAction
          isDisabled={!props.order.canOrder()}
          onPress={() => props.order.buy(props.prices.poster)}
        >
          {readText(
            props.order.posterCount() > 0 ? 'camera.buy.another.button.text' : 'catalog.purchase_confirmation.buy',
          )}
        </PushButton>
      </div>
    </section>
  );
};

const PublishingOffer = (props: PhotoOffersProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['offer']} data-publishing="">
      <strong class={styles['title']}>
        {readText(props.order.isPublished() ? 'camera.publish.successful' : 'camera.publish.explanation')}
      </strong>
      <span class={styles['explanation']}>
        {readText(
          props.order.isPublished() ? 'camera.publish.success.short.info' : 'camera.publish.detailed.explanation',
        )}
      </span>
      <Show when={props.order.isPublished() && props.order.print()}>
        {(print) => (
          <a class={styles['published']} href={print().path} target="_blank" rel="noreferrer">
            {readText('camera.link.to.published')}
          </a>
        )}
      </Show>
      <Show when={!props.order.isPublished()}>
        <PhotoPrice duckets={props.prices.publishing.points} />
        <div class={styles['order']}>
          <PushButton
            isMainAction
            isDisabled={!props.order.canOrder()}
            onPress={() => props.order.publish(props.prices.publishing)}
          >
            {readText('camera.publish.button.text')}
          </PushButton>
        </div>
      </Show>
    </section>
  );
};

export const PhotoOffers = (props: PhotoOffersProps) => (
  <>
    <PosterOffer {...props} />
    <PublishingOffer {...props} />
  </>
);
