import type { WiredTrade, WiredTradeTerms } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import styles from './wired-trade-panel.module.css';

interface TradeTermsProps {
  readonly trade: WiredTrade;
  readonly loadDescriber: BuildingControls['loadDescriber'];
}

const ACCEPTED_TEXTS: Readonly<Record<WiredTradeTerms['accepted'], string>> = {
  credits: 'You can give any furniture that is worth credits.',
  furniture: 'You can give any furniture that may be traded.',
  anything: 'You can give any furniture that may be traded, and furniture that is worth credits.',
  payments: 'You pay',
};

const describeRepetition = ({ terms: { mostTimes, repetition }, times }: WiredTrade): string => {
  if (repetition === 'once') return '';
  if (repetition === 'exactly') return `You do this ${mostTimes} times in one go, so give ${mostTimes} times as much.`;
  return `You can do this up to ${mostTimes} times in one go. Your offer is enough for ${times}.`;
};

export const TradeTerms = (props: TradeTermsProps) => {
  const describer = createMemo(() => props.loadDescriber());
  return (
    <div class={styles['terms']}>
      <div class={styles['line']}>
        {ACCEPTED_TEXTS[props.trade.terms.accepted]}
        <For each={props.trade.terms.payments}>
          {(payment, position) => (
            <>
              <Show when={position() > 0}>or</Show>
              <ExchangeParts parts={payment} describe={describer()} />
            </>
          )}
        </For>
      </div>
      <Show when={props.trade.terms.reward.length > 0}>
        <div class={styles['line']}>
          You get
          <ExchangeParts parts={props.trade.terms.reward} describe={describer()} />
        </div>
      </Show>
      <Show when={props.trade.terms.text}>
        {(text) => <p class={styles['text']}>A player wrote this, and the hotel does not check it: “{text()}”</p>}
      </Show>
      <Show when={describeRepetition(props.trade)}>{(text) => <p class={styles['text']}>{text()}</p>}</Show>
    </div>
  );
};
