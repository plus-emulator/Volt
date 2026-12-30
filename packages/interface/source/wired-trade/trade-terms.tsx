import type { WiredTrade } from '@volt/world';
import { createSignal, createUniqueId, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { isPayment } from './is-payment.ts';
import { TermSides } from './term-sides.tsx';
import { TermsStatus } from './terms-status.tsx';
import styles from './trade-terms.module.css';

interface TradeTermsProps {
  readonly trade: WiredTrade;
  readonly typeName: string;
  readonly describe: FurnitureDescriber;
}

export const TradeTerms = (props: TradeTermsProps) => {
  const readText = useWindowTexts();
  const termsId = createUniqueId();
  const [bubble, setBubble] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const terms = () => props.trade.terms;
  onSettled(() => {
    if (props.trade.hasOpenTerms) bubble()?.showPopover();
  });
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        popovertarget={termsId}
        aria-label={readText('inventory.wired_trading.requirements.title', { type: props.typeName })}
      >
        <ArtIcon name="terms" title="i" />
      </button>
      <aside
        ref={setBubble}
        id={termsId}
        class={styles['bubble']}
        popover="manual"
        data-replaced={props.trade.isReplacement ? '' : undefined}
      >
        <p class={styles['title']}>
          {readText('inventory.wired_trading.requirements.title', { type: props.typeName })}
        </p>
        <TermSides terms={terms()} describe={props.describe} />
        <TermsStatus trade={props.trade} />
        <Show when={isPayment(terms()) && terms().text}>
          <p class={styles['disclaimer']}>
            <StyledText
              name="inventory.wired_trading.requirements.receive_text_disclaimer"
              values={{ you_get_name: readText('inventory.wired_trading.requirements.receiving') }}
            />
          </p>
        </Show>
      </aside>
    </>
  );
};
