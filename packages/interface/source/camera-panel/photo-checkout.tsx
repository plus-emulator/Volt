import { onCleanup, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { createPhotoOrder } from './create-photo-order.ts';
import styles from './photo-checkout.module.css';
import { PhotoOffers } from './photo-offers.tsx';
import { throwPoster } from './throw-poster.ts';

interface PhotoCheckoutProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

const CHECKOUT_RULES: WindowRules = { size: [340, 'auto'], place: 'center', dragArea: 'window' };

export const PhotoCheckout = (props: PhotoCheckoutProps) => {
  const readText = useWindowTexts();
  const { camera } = props.controls;
  const order = createPhotoOrder(props.controls, readText);
  let picture: HTMLImageElement | undefined;
  onCleanup(
    camera.subscribe(({ kind }) => {
      if (kind === 'posterBought' && picture) throwPoster(picture);
    }),
  );
  const prices = followSource(camera, (source) => source.prices);
  return (
    <Panel title={readText('camera.confirm_phase.title')} frame="gray" rules={CHECKOUT_RULES} onClose={props.onClose}>
      <div class={styles['checkout']}>
        <div class={styles['picture']} data-failed={order.hasFailed() ? '' : undefined}>
          <Show when={order.print()} fallback={!order.hasFailed() && readText('camera.loading')}>
            {(print) => (
              <img
                ref={(element) => {
                  picture = element;
                }}
                src={print().path}
                alt={readText('camera.confirm_phase.info')}
              />
            )}
          </Show>
        </div>
        <output class={styles['state']}>{order.describeState()}</output>
        <Show when={prices()}>
          {(shown) => <PhotoOffers controls={props.controls} order={order} prices={shown()} />}
        </Show>
        <p class={styles['disclaimer']}>{readText('camera.warning.disclaimer')}</p>
        <div class={styles['cancel']}>
          <PushButton onPress={props.onClose}>
            {readText(order.hasOrdered() ? 'generic.close' : 'catalog.purchase_confirmation.cancel')}
          </PushButton>
        </div>
        <ShortageCard purchase={order.shortage} />
        <Show when={order.alert()}>{(text) => <PlainAlert text={text()} onClose={order.forgetAlert} />}</Show>
      </div>
    </Panel>
  );
};
