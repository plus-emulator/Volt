import type { ExchangePart, ExchangeRule } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './trade-terms.module.css';

interface ExchangeRulesProps {
  readonly rules: readonly ExchangeRule[];
  readonly describe: FurnitureDescriber;
}

interface PartProps {
  readonly part: ExchangePart;
  readonly isFirst: boolean;
  readonly describe: FurnitureDescriber;
}

const CreditCoin = () => {
  const readText = useWindowTexts();
  loadPanelArt('credit-coin');
  return <ArtIcon name="credit-coin" title={readText('wiredcontracts.element.type.0')} />;
};

const Part = (props: PartProps) => (
  <li class={styles['part']}>
    <Show when={!props.isFirst}>
      <span>&amp;</span>
    </Show>
    <Show when={props.part.amount > 1}>
      <span>{props.part.amount}x</span>
    </Show>
    <span class={styles['picture']}>
      <Show when={props.part.furniture} fallback={<CreditCoin />}>
        {(furniture) => {
          const description = () => props.describe({ ...furniture(), state: furniture().posterId });
          return <img src={description().iconUrl} alt={description().title} title={description().title} />;
        }}
      </Show>
    </span>
  </li>
);

export const ExchangeRules = (props: ExchangeRulesProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['rules']} data-single={props.rules.length === 1 ? '' : undefined}>
      <For each={props.rules}>
        {(rule, position) => (
          <div class={styles['rule']}>
            <span class={styles['or']}>
              {position() > 0 ? readText('inventory.wired_trading.requirements.or') : ''}
            </span>
            <ul class={styles['parts']}>
              <For each={rule}>
                {(part, place) => <Part part={part} isFirst={place() === 0} describe={props.describe} />}
              </For>
            </ul>
          </div>
        )}
      </For>
    </div>
  );
};
