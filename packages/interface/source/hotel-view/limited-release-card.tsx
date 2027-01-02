import type { LimitedRelease } from '@volt/world';
import { createEffect, createMemo, Loading, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { SHOP_LINK, writeOfferLink } from '../link-controls.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './limited-release-card.module.css';
import { NewsBox } from './news-box.tsx';
import { ReleaseClock } from './release-clock.tsx';

interface LimitedReleaseCardProps {
  readonly release: LimitedRelease;
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links' | 'locateImage'>;
}

const PICTURE = 'reception/new_limited_released.png';
const LONGEST_WAIT_MILLISECONDS = 3_600_000;

const askAgainAfter = (props: LimitedReleaseCardProps): void => {
  createEffect(
    () => props.release,
    ({ endsAt }) => {
      if (endsAt === undefined) return undefined;
      const wait = endsAt - performance.now() + MILLISECONDS_PER_SECOND;
      const timer = setTimeout(
        props.controls.hotelNews.commands.requestLimitedRelease,
        Math.min(wait, LONGEST_WAIT_MILLISECONDS),
      );
      return () => clearTimeout(timer);
    },
  );
};

const ReleasedOffer = (props: LimitedReleaseCardProps & { readonly offerId: number }) => {
  const readText = useWindowTexts();
  const description = createMemo(() => props.controls.hotelNews.describeRare(props.release.productCode));
  return (
    <div class={styles['offer']}>
      <PushButton onPress={() => props.controls.links.follow(writeOfferLink(props.offerId))}>
        <Loading fallback={readText('landing.view.next.ltd.get')}>
          {description()?.title ?? readText('landing.view.next.ltd.get')}
        </Loading>
      </PushButton>
    </div>
  );
};

export const LimitedReleaseCard = (props: LimitedReleaseCardProps) => {
  loadPanelArt('hotel-view');
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.release.endsAt);
  const offerId = () => props.release.page?.offerId;
  askAgainAfter(props);
  const openShop = (): void => {
    const id = offerId();
    props.controls.links.follow(id === undefined ? SHOP_LINK : writeOfferLink(id));
  };
  return (
    <Show when={offerId() !== undefined || secondsLeft() > 0}>
      <NewsBox>
        <img class={styles['picture']} src={props.controls.locateImage(PICTURE)} alt="" />
        <div class={styles['news']}>
          <h2 class={styles['title']}>{readText('landing.view.next.ltd.header')}</h2>
          <PushButton onPress={openShop}>{readText('landing.view.next.ltd.opencatalogue')}</PushButton>
        </div>
        <Show
          when={offerId()}
          fallback={
            <div class={styles['clock']}>
              <ReleaseClock secondsLeft={secondsLeft()} />
            </div>
          }
        >
          {(id) => <ReleasedOffer {...props} offerId={id()} />}
        </Show>
      </NewsBox>
    </Show>
  );
};
