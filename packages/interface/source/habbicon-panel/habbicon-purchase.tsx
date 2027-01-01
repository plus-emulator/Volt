import { type Habbicon, type HabbiconSet, isOwnedHabbicon, type Price } from '@volt/world';
import { Show, untrack, useContext } from 'solid-js';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { HabbiconBook } from './create-habbicon-book.ts';
import { createHabbiconOrder, type HabbiconOrder } from './create-habbicon-order.ts';
import { HabbiconPrice } from './habbicon-price.tsx';
import styles from './habbicon-purchase.module.css';
import { listMissing } from './measure-collection.ts';

interface HabbiconPurchaseProps {
  readonly order: HabbiconOrder;
  readonly book: HabbiconBook;
  readonly controls: Pick<HotelControls, 'catalogue' | 'habbicons' | 'locateImage' | 'purse'>;
  readonly onClose: () => void;
}

const PURCHASE_RULES: WindowRules = { size: [353, 'auto'], place: 'center' };

const takeMainAmount = ({ price }: Pick<Habbicon, 'price'>): number => price.credits || price.points;

const SetSaving = (props: { readonly set: HabbiconSet }) => {
  const readText = useWindowTexts();
  const fullPrice = () => listMissing(props.set).reduce((sum, habbicon) => sum + takeMainAmount(habbicon), 0);
  const saving = () => fullPrice() - takeMainAmount(props.set);
  const writeAmount = (amount: number): string => (props.set.price.credits > 0 ? `${amount}c` : String(amount));
  return (
    <Show when={saving() > 0}>
      <p class={styles['saving']}>
        {readText('habbicon_purchase.confirm.normal_price')} <span>{writeAmount(fullPrice())}</span>
      </p>
      <p class={styles['saving']}>
        <b>{readText('habbicon_purchase.confirm.discount')}</b> <b>{writeAmount(saving())}</b>
      </p>
    </Show>
  );
};

const PurchasePreview = (props: HabbiconOrder & { readonly setTitle: string }) => {
  const readText = useWindowTexts();
  const { loadHabbiconSetImage } = useContext(PainterProvider);
  return (
    <figure class={styles['preview']}>
      <span>
        <Show when={props.habbicon} fallback={<LoadedImage source={props.set.id} load={loadHabbiconSetImage} />}>
          {(habbicon) => <HabbiconImage habbiconId={habbicon().id} />}
        </Show>
      </span>
      <figcaption>{props.habbicon ? props.setTitle : readText('habbicon_purchase.confirm.set.preview')}</figcaption>
    </figure>
  );
};

const PurchaseGain = (props: { readonly set: HabbiconSet; readonly setTitle: string }) => {
  const readText = useWindowTexts();
  const count = () => listMissing(props.set).length;
  return (
    <>
      <p>{readText('habbicon_purchase.confirm.set.desc', { set_name: props.setTitle })}</p>
      <strong>
        {count() === 1
          ? readText('habbicon_purchase.confirm.set.receive.one')
          : readText('habbicon_purchase.confirm.set.receive', { count: count() })}
      </strong>
    </>
  );
};

const PurchaseProgress = (props: { readonly set: HabbiconSet }) => {
  const readText = useWindowTexts();
  const total = () => props.set.habbicons.length;
  const progress = () => Math.min(total(), props.set.habbicons.filter(isOwnedHabbicon).length + 1);
  return (
    <>
      <p>{readText('habbicon_purchase.confirm.habbicon.desc')}</p>
      <strong>
        {readText('habbicon_purchase.confirm.habbicon.progress', { progress: progress(), total: total() })}
      </strong>
    </>
  );
};

const PurchaseDetails = (props: HabbiconPurchaseProps & { readonly price: Price; readonly setTitle: string }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['details']}>
      <h3>{props.order.habbicon ? props.book.findTitle(props.order.habbicon.id) : props.setTitle}</h3>
      <Show when={props.order.habbicon} fallback={<PurchaseGain set={props.order.set} setTitle={props.setTitle} />}>
        <PurchaseProgress set={props.order.set} />
      </Show>
      <div class={styles['cost']}>
        {readText(
          props.order.habbicon ? 'catalog.purchase.confirmation.dialog.cost' : 'habbicon_purchase.confirm.set_price',
        )}
        <HabbiconPrice price={props.price} locateImage={props.controls.locateImage} />
      </div>
    </div>
  );
};

export const HabbiconPurchase = (props: HabbiconPurchaseProps) => {
  const readText = useWindowTexts();
  const purchase = untrack(() => createHabbiconOrder(props.controls, props.order, () => props.onClose()));
  const setTitle = () => props.book.findSetTitle(props.order.set);
  return (
    <Panel title={readText('habbicon_purchase.confirm.title')} rules={PURCHASE_RULES} onClose={props.onClose}>
      <div class={styles['purchase']}>
        <PurchasePreview set={props.order.set} habbicon={props.order.habbicon} setTitle={setTitle()} />
        <PurchaseDetails {...props} price={purchase.price} setTitle={setTitle()} />
        <Show when={!props.order.habbicon}>
          <SetSaving set={props.order.set} />
        </Show>
        <footer class={styles['buttons']}>
          <PushButton isDisabled={purchase.isWaiting()} onPress={props.onClose}>
            {readText('catalog.purchase_confirmation.cancel')}
          </PushButton>
          <LookButton look="thick" isMainAction isDisabled={purchase.isWaiting()} onPress={purchase.buy}>
            {readText('catalog.purchase_confirmation.buy')}
          </LookButton>
        </footer>
      </div>
      <Show when={purchase.notice()}>
        {(notice) => (
          <PlainAlert title={readText('habbicon_purchase.confirm.title')} text={notice()} onClose={purchase.cancel} />
        )}
      </Show>
      <ShortageCard purchase={purchase} />
    </Panel>
  );
};
