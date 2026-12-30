import type { Price, TargetedOffer } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchaseConfirmation, SUCCESS_MESSAGE } from '../catalogue-panel/create-purchase.ts';
import { PurchaseFooter } from '../catalogue-panel/purchase-footer.tsx';
import { QuantityField } from '../catalogue-panel/quantity-field.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { describeShortage } from '../describe-shortage.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import styles from './targeted-offer-panel.module.css';

interface TargetedOfferPanelProps {
  readonly offer: TargetedOffer;
  readonly controls: CatalogueControls;
}

const END_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const AMOUNT_LEFT = '%itemsleft%';
const TARGETED_PICTURE = 'targetedoffers/coins_diamonds_icon.png';

export const TargetedOfferPanel = (props: TargetedOfferPanelProps) => {
  const { catalogue, purse, targeted } = props.controls;
  const confirmation = createPurchaseConfirmation(catalogue, {
    successNotice: SUCCESS_MESSAGE,
    onBought: targeted.commands.request,
  });
  const [chosenQuantity, setQuantity] = createSignal(1);
  const quantity = () => Math.min(chosenQuantity(), props.offer.mostPerPurchase);
  const price = (): Price => {
    const { credits, points, pointsType } = props.offer;
    return { credits: credits * quantity(), points: points * quantity(), pointsType };
  };
  const describe = (text: string) => readPlainText(text).replace(AMOUNT_LEFT, String(props.offer.mostPerPurchase));
  return (
    <Panel title={describe(props.offer.title)} onClose={() => targeted.commands.minimize(true)}>
      <PanelBody>
        <Show when={props.offer.imagePath}>
          {(path) => <img class={styles['image']} src={props.controls.locateImage(path())} alt="" />}
        </Show>
        <p class={styles['text']}>{describe(props.offer.text)}</p>
        <Show when={props.offer.endsAt}>{(end) => <p>This offer ends on {END_FORMAT.format(end())}.</p>}</Show>
        <PurchaseFooter
          purchase={confirmation}
          notice={confirmation.notice()}
          price={price()}
          summary={{
            title: describe(props.offer.title),
            iconUrl: props.controls.locateImage(TARGETED_PICTURE),
            quantity: quantity(),
            price: price(),
            layout: 'targeted',
          }}
          canStart
          locateImage={props.controls.locateImage}
          onStart={() => confirmation.ask(describeShortage(purse, price()))}
          onConfirm={() => confirmation.send(() => targeted.commands.buy(props.offer.id, quantity()))}
        >
          <Show when={props.offer.mostPerPurchase > 1}>
            <QuantityField
              quantity={quantity()}
              most={props.offer.mostPerPurchase}
              isDisabled={confirmation.stage() !== 'choosing'}
              onChange={setQuantity}
            />
          </Show>
        </PurchaseFooter>
      </PanelBody>
    </Panel>
  );
};
