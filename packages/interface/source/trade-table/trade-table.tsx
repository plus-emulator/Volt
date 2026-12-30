import type { TradeSide } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { TradeControls } from '../trade-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { OfferBrowser, type OfferSources } from './offer-browser.tsx';
import { TradeCommands } from './trade-commands.tsx';
import { TradeOffer } from './trade-offer.tsx';
import styles from './trade-table.module.css';

interface TradeTableProps extends OfferSources {
  readonly commands: Omit<TradeControls['commands'], 'start'>;
  readonly otherSide: TradeSide | undefined;
  readonly otherName: string;
  readonly otherVerb: string;
  readonly advice: string;
  readonly warning?: string | undefined;
  readonly isAwaitingConfirmation: boolean;
  readonly canAccept: boolean;
  readonly canGoBack: boolean;
}

export const TradeTable = (props: TradeTableProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.building.loadDescriber());
  const isLocked = () => props.isAwaitingConfirmation || props.ownSide.hasAccepted;
  return (
    <div class={styles['table']}>
      <OfferBrowser {...props} isLocked={isLocked()} onOffer={props.commands.offer} />
      <div class={styles['offers']}>
        <output class={styles['advice']}>{props.advice}</output>
        <TradeOffer
          traderName={readText('inventory.trading.you')}
          verb={readText('inventory.trading.areoffering')}
          side={props.ownSide}
          isLocked={isLocked()}
          describe={describer()}
          onWithdraw={isLocked() ? undefined : props.commands.withdraw}
        />
        <Show when={props.otherSide}>
          {(side) => (
            <TradeOffer
              traderName={props.otherName}
              verb={props.otherVerb}
              side={side()}
              isLocked={props.isAwaitingConfirmation || side().hasAccepted}
              describe={describer()}
            />
          )}
        </Show>
      </div>
      <Show when={props.warning}>{(warning) => <output class={styles['warning']}>{warning()}</output>}</Show>
      <div class={styles['commands']}>
        <TradeCommands
          commands={props.commands}
          hasAccepted={props.ownSide.hasAccepted}
          isAwaitingConfirmation={props.isAwaitingConfirmation}
          canAccept={props.canAccept}
          canGoBack={props.canGoBack}
        />
      </div>
    </div>
  );
};
