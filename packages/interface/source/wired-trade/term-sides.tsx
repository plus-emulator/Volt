import type { WiredTradeTerms } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ExchangeRules } from './exchange-rules.tsx';
import { isPayment } from './is-payment.ts';
import styles from './trade-terms.module.css';

const ACCEPTED_TEXTS: Readonly<Record<WiredTradeTerms['accepted'], WindowTextKey | undefined>> = {
  credits: 'inventory.wired_trading.requirements.donation.coins',
  furniture: 'inventory.wired_trading.requirements.donation.furni',
  anything: 'inventory.wired_trading.requirements.donation.all',
  payments: undefined,
};

interface SideTermsProps {
  readonly title: string;
  readonly children: SolidElement;
}

interface TermSidesProps {
  readonly terms: WiredTradeTerms;
  readonly describe: FurnitureDescriber;
}

const SideTerms = (props: SideTermsProps) => (
  <section class={styles['side']}>
    <h4 class={styles['heading']}>{props.title}</h4>
    <div class={styles['definition']}>{props.children}</div>
  </section>
);

export const TermSides = (props: TermSidesProps) => {
  const readText = useWindowTexts();
  const hasReceipt = () => !isPayment(props.terms) || props.terms.text !== '';
  const hasShortRules = () =>
    props.terms.reward.length === 1 &&
    props.terms.payments.length > 0 &&
    props.terms.payments.every(({ length }) => length === 1);
  return (
    <div class={styles['sides']} data-short={hasShortRules() ? '' : undefined}>
      <SideTerms title={readText('inventory.wired_trading.requirements.offering')}>
        <Show
          when={ACCEPTED_TEXTS[props.terms.accepted]}
          keyed
          fallback={<ExchangeRules rules={props.terms.payments} describe={props.describe} />}
        >
          {(name) => <span class={styles['any']}>{readText(name)}</span>}
        </Show>
      </SideTerms>
      <Show when={hasReceipt()}>
        <SideTerms title={readText('inventory.wired_trading.requirements.receiving')}>
          <Show
            when={isPayment(props.terms)}
            fallback={<ExchangeRules rules={[props.terms.reward]} describe={props.describe} />}
          >
            <b class={styles['any']}>{props.terms.text}</b>
          </Show>
        </SideTerms>
      </Show>
    </div>
  );
};
