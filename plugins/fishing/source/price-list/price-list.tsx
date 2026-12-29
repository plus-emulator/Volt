import type { PluginApi } from '@volt/plugin-api';
import { createMemo, For } from 'solid-js';
import type { Price } from '../generated/messages.ts';
import styles from './price-list.module.css';

interface PriceListProps {
  readonly prices: readonly Price[];
  readonly describeCurrency: PluginApi['describeCurrency'];
}

export const PriceList = (props: PriceListProps) => (
  <span class={styles['prices']}>
    <For each={props.prices} keyed={({ currency }) => currency} fallback="–">
      {(price) => {
        const currency = createMemo(() => props.describeCurrency(price().currency));
        return (
          <span class={styles['price']}>
            <img src={currency().imageUrl} alt={currency().name} />
            {price().amount.toLocaleString()}
          </span>
        );
      }}
    </For>
  </span>
);
