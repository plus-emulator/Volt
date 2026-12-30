import type { WiredTrade } from '@volt/world';
import { Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { HelpBubble } from '../help-bubble/help-bubble.tsx';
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
  const title = () => readText('inventory.wired_trading.requirements.title', { type: props.typeName });
  return (
    <HelpBubble label={title()} isOpenAtFirst={props.trade.hasOpenTerms} isReplaced={props.trade.isReplacement}>
      <p class={styles['title']}>{title()}</p>
      <TermSides terms={props.trade.terms} describe={props.describe} />
      <TermsStatus trade={props.trade} />
      <Show when={isPayment(props.trade.terms) && props.trade.terms.text}>
        <p class={styles['disclaimer']}>
          <StyledText
            name="inventory.wired_trading.requirements.receive_text_disclaimer"
            values={{ you_get_name: readText('inventory.wired_trading.requirements.receiving') }}
          />
        </p>
      </Show>
    </HelpBubble>
  );
};
