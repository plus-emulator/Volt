import type { CataloguePage } from '@volt/world';
import { createSignal, For, onCleanup, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './front-page.module.css';

const LONGEST_CODE = 45;

interface FrontPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly onOpenLink: (link: string) => void;
}

export const FrontPage = (props: FrontPageProps) => {
  const { catalogue, redeemVoucher } = props.controls;
  const readText = useWindowTexts();
  const [code, setCode] = createSignal('');
  const [voucherNotice, setVoucherNotice] = createSignal('');
  const redeem = (): void => {
    setVoucherNotice('');
    if (code().trim() !== '') redeemVoucher(code().trim());
  };
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind !== 'voucherAnswered') return;
      setVoucherNotice(change.isAccepted ? 'Your voucher was redeemed.' : 'This voucher code is not valid.');
    }),
  );
  return (
    <div class={styles['front']}>
      <div class={styles['promotions']}>
        <For each={props.page.promotions}>
          {({ imagePath, pageLink, title }) => (
            <button class={styles['promotion']} type="button" onClick={() => props.onOpenLink(pageLink)}>
              <img class={styles['image']} src={props.controls.locateImage(imagePath)} alt="" />
              <span class={styles['title']}>{title}</span>
            </button>
          )}
        </For>
      </div>
      <div class={styles['voucher']}>
        <span class={styles['voucherLabel']}>{readText('shop.redeem.button')}</span>
        <TextField type="text" label="Voucher code" longestText={LONGEST_CODE} onInput={setCode} onEnter={redeem} />
        <PushButton isDisabled={code().trim() === ''} onPress={redeem}>
          Redeem
        </PushButton>
        <Show when={voucherNotice()}>
          <output class={styles['notice']}>{voucherNotice()}</output>
        </Show>
      </div>
    </div>
  );
};
