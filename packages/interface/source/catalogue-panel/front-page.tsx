import type { CataloguePage } from '@volt/world';
import { createSignal, For, onCleanup, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './front-page.module.css';

const LONGEST_CODE = 45;
const VOUCHER_ANSWERS = {
  accepted: { title: 'catalog.alert.voucherredeem.ok.title', text: 'catalog.alert.voucherredeem.ok.description' },
  missing: { title: 'catalog.voucher.empty.title', text: 'catalog.voucher.empty.desc' },
  refused: { title: 'catalog.alert.voucherredeem.error.title', text: 'catalog.alert.voucherredeem.error.description' },
} as const;

interface FrontPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'catalogue' | 'locateImage'>;
  readonly onOpenLink: (link: string) => void;
}

const VoucherField = (props: Pick<FrontPageProps, 'controls'>) => {
  const { catalogue, commands } = props.controls.catalogue;
  const readText = useWindowTexts();
  const [code, setCode] = createSignal('');
  const [answer, setAnswer] = createSignal<keyof typeof VOUCHER_ANSWERS>();
  const redeem = (): void => {
    if (code().trim() === '') setAnswer('missing');
    else commands.redeemVoucher(code().trim());
    setCode('');
  };
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind === 'voucherAnswered') setAnswer(change.isAccepted ? 'accepted' : 'refused');
    }),
  );
  return (
    <div class={styles['voucher']} data-part="voucher">
      <span class={styles['voucherLabel']}>{readText('shop.redeem.button')}</span>
      <TextField
        type="text"
        label={readText('shop.redeem.button')}
        hint=""
        longestText={LONGEST_CODE}
        text={code()}
        onInput={setCode}
        onEnter={redeem}
      />
      <PushButton onPress={redeem}>{readText('redeem')}</PushButton>
      <Show when={answer()}>
        {(shown) => (
          <PlainAlert
            title={readText(VOUCHER_ANSWERS[shown()].title)}
            text={readText(VOUCHER_ANSWERS[shown()].text)}
            onClose={() => setAnswer(undefined)}
          />
        )}
      </Show>
    </div>
  );
};

export const FrontPage = (props: FrontPageProps) => (
  <div class={styles['front']}>
    <div class={styles['promotions']}>
      <For each={props.page.promotions}>
        {({ imagePath, pageLink, title }) => (
          <button
            class={styles['promotion']}
            data-part="promotion"
            type="button"
            aria-label={title}
            onClick={() => props.onOpenLink(pageLink)}
          >
            <img class={styles['image']} src={props.controls.locateImage(imagePath)} alt="" />
            <span class={styles['title']}>
              <span class={styles['words']}>{title}</span>
            </span>
          </button>
        )}
      </For>
    </div>
    <VoucherField controls={props.controls} />
  </div>
);
