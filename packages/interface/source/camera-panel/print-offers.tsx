import type { CameraPhoto, Price } from '@volt/world';
import { createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { PurchaseFooter } from '../catalogue-panel/purchase-footer.tsx';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { describeDuration } from '../describe-duration.ts';
import { describeShortage } from '../describe-shortage.ts';
import { followSource } from '../follow-source.ts';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './camera-panel.module.css';

interface PrintOffersProps {
  readonly print: CameraPhoto;
  readonly controls: CameraControls;
}

const SILENCE_NOTICE = 'The hotel did not answer. Look in your inventory before you try again.';

const describeRefusal = (secondsToWait: number): string =>
  secondsToWait > 0
    ? `You can publish your next photo in ${describeDuration(Math.ceil(secondsToWait / SECONDS_PER_MINUTE))}.`
    : 'The hotel did not publish this photo.';

export const PrintOffers = (props: PrintOffersProps) => {
  const { camera, commands, locateImage, purse } = props.controls;
  const prices = followSource(camera, (source) => source.prices);
  const [isPublished, setPublished] = createSignal(false);
  const poster = createConfirmation(SILENCE_NOTICE);
  const publishing = createConfirmation('The hotel did not answer.');
  const start = (confirmation: Confirmation, price: Price): void => confirmation.ask(describeShortage(purse, price));
  onSettled(commands.requestPrices);
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'posterBought') poster.settle('Bought. The poster is in your inventory.');
      if (change.kind === 'posterRefused') poster.settle('The hotel did not sell you this poster.');
      if (change.kind === 'publishingRefused') publishing.settle(describeRefusal(change.secondsToWait));
      if (change.kind !== 'published') return;
      publishing.settle('Everyone can see your photo on the website of the hotel now.');
      setPublished(true);
    }),
  );
  return (
    <Show when={prices()} fallback={<p>Loading the prices…</p>}>
      {(shown) => (
        <>
          <div class={styles['offers']}>
            <PurchaseFooter
              title="Buy as a poster"
              purchase={poster}
              notice={poster.notice()}
              price={shown().poster}
              canStart
              locateImage={locateImage}
              onStart={() => start(poster, shown().poster)}
              onConfirm={() => poster.send(() => commands.buyPoster(props.print.id))}
            />
            <PurchaseFooter
              title="Publish"
              purchase={publishing}
              notice={publishing.notice()}
              price={shown().publishing}
              canStart={!isPublished()}
              locateImage={locateImage}
              onStart={() => start(publishing, shown().publishing)}
              onConfirm={() => publishing.send(() => commands.publish(props.print.id))}
            />
          </div>
        </>
      )}
    </Show>
  );
};
