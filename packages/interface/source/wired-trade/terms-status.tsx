import type { WiredTrade } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { isPayment } from './is-payment.ts';
import styles from './trade-terms.module.css';

const findStatus = ({ canAccept, terms: { repetition }, times }: WiredTrade): WindowTextKey => {
  if (repetition === 'exactly') return 'inventory.wired_trading.requirements.indicator.multi';
  if (!canAccept) return 'inventory.wired_trading.requirements.indicator.not_met';
  return repetition === 'upTo' && times > 1
    ? 'inventory.wired_trading.requirements.indicator.met_numbered'
    : 'inventory.wired_trading.requirements.indicator.met';
};

export const TermsStatus = (props: { readonly trade: WiredTrade }) => (
  <>
    <output class={styles['status']}>
      <span>
        <StyledText
          name={findStatus(props.trade)}
          values={{ times: props.trade.terms.mostTimes, amount: props.trade.times }}
        />
      </span>
      <ArtIcon name={props.trade.canAccept ? 'terms-met' : 'terms-not-met'} title="" />
    </output>
    <Show when={props.trade.terms.repetition === 'upTo'}>
      <p class={styles['note']}>
        <StyledText
          name={`inventory.wired_trading.requirements.auto_mode_hint_${isPayment(props.trade.terms) ? 'payment' : 'trade'}`}
          values={{ amount: props.trade.terms.mostTimes }}
        />
      </p>
    </Show>
  </>
);
