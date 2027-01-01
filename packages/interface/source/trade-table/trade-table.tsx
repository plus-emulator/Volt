import { type Element as SolidElement, Show } from 'solid-js';
import type { TradeControls } from '../trade-controls.ts';
import { TradeBrowser, type OfferSources } from './trade-browser.tsx';
import { type TradeAnswers, TradeCommands } from './trade-commands.tsx';
import styles from './trade-table.module.css';

interface TradeTableProps extends OfferSources {
  readonly commands: Pick<TradeControls['commands'], 'offer'> & TradeAnswers;
  readonly children: SolidElement;
  readonly advice: string;
  readonly warning?: string | undefined;
  readonly note?: SolidElement;
  readonly hasAccepted: boolean;
  readonly isAwaitingConfirmation: boolean;
  readonly canAccept: boolean;
  readonly onCancel: () => void;
}

export const TradeTable = (props: TradeTableProps) => (
  <div class={styles['table']}>
    <TradeBrowser
      {...props}
      isLocked={props.isAwaitingConfirmation || props.hasAccepted}
      onOffer={props.commands.offer}
    />
    <div class={styles['offers']}>
      <output class={styles['advice']}>{props.advice}</output>
      {props.children}
    </div>
    <div class={styles['answers']}>
      <Show when={props.warning}>{(warning) => <output class={styles['warning']}>{warning()}</output>}</Show>
      <div class={styles['commands']}>
        <TradeCommands {...props} />
      </div>
    </div>
  </div>
);
