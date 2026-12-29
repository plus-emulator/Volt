import type { OwnedFurniture, TradeSide } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { TradeControls } from '../trade-controls.ts';
import { OfferBrowser } from './offer-browser.tsx';
import { TradeCommands } from './trade-commands.tsx';
import { TradeOffer } from './trade-offer.tsx';
import styles from './trade-table.module.css';

interface TradeTableProps {
  readonly building: BuildingControls;
  readonly commands: Omit<TradeControls['commands'], 'start'>;
  readonly ownSide: TradeSide;
  readonly otherSide: TradeSide | undefined;
  readonly otherName: string;
  readonly otherVerb: string;
  readonly advice: string;
  readonly isAwaitingConfirmation: boolean;
  readonly canAccept: boolean;
  readonly canGoBack: boolean;
  readonly canOffer?: (furniture: OwnedFurniture) => boolean;
}

export const TradeTable = (props: TradeTableProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <div class={styles['table']}>
      <Show when={!props.isAwaitingConfirmation}>
        <OfferBrowser
          building={props.building}
          ownSide={props.ownSide}
          canOffer={props.canOffer}
          onOffer={props.commands.offer}
        />
      </Show>
      <output class={styles['advice']}>{props.advice}</output>
      <div class={styles['offers']}>
        <TradeOffer
          traderName="You"
          verb="are offering"
          side={props.ownSide}
          describe={describer()}
          onWithdraw={props.isAwaitingConfirmation ? undefined : props.commands.withdraw}
        />
        <Show when={props.otherSide}>
          {(side) => (
            <TradeOffer traderName={props.otherName} verb={props.otherVerb} side={side()} describe={describer()} />
          )}
        </Show>
      </div>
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
