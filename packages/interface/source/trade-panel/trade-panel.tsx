import { findPlayerAvatar, type Room, type TradeSide } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { TradeControls } from '../trade-controls.ts';
import { adviseTrader } from './advise-trader.ts';
import { OfferBrowser } from './offer-browser.tsx';
import { TradeCommands } from './trade-commands.tsx';
import { TradeOffer } from './trade-offer.tsx';
import styles from './trade-panel.module.css';

interface TradePanelProps {
  readonly room: Room;
  readonly building: BuildingControls;
  readonly controls: TradeControls;
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
}

export const TradePanel = (props: TradePanelProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  const isAwaitingConfirmation = followSource(props.controls.trade, (trade) => trade.isAwaitingConfirmation);
  const partnerName = createMemo(() => findPlayerAvatar(props.room.avatars, props.partnerSide.accountId)?.name ?? '');
  const advice = () =>
    adviseTrader({
      ownSide: props.ownSide,
      partnerSide: props.partnerSide,
      isAwaitingConfirmation: isAwaitingConfirmation(),
    });
  return (
    <Panel title={`Trading with ${partnerName()}`} onClose={() => props.controls.commands.cancel()}>
      <Loading>
        <div class={styles['trade']}>
          <Show when={!isAwaitingConfirmation()}>
            <OfferBrowser building={props.building} ownSide={props.ownSide} onOffer={props.controls.commands.offer} />
          </Show>
          <div class={styles['offers']}>
            <TradeOffer
              traderName="You"
              verb="are offering"
              side={props.ownSide}
              describe={describer()}
              onWithdraw={isAwaitingConfirmation() ? undefined : props.controls.commands.withdraw}
            />
            <TradeOffer traderName={partnerName()} verb="is offering" side={props.partnerSide} describe={describer()} />
          </div>
          <output class={styles['advice']}>{advice()}</output>
          <div class={styles['commands']}>
            <TradeCommands
              commands={props.controls.commands}
              hasAccepted={props.ownSide.hasAccepted}
              isAwaitingConfirmation={isAwaitingConfirmation()}
            />
          </div>
        </div>
      </Loading>
    </Panel>
  );
};
