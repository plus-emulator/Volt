import { canPayWith, type WiredTrade } from '@volt/world';
import { createMemo, createSignal, Loading } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { TradeTable } from '../trade-table/trade-table.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { TradeDeadline } from './trade-deadline.tsx';
import { TradeTerms } from './trade-terms.tsx';

interface WiredTradePanelProps {
  readonly controls: WiredChestControls;
  readonly trade: WiredTrade;
}

const findTitle = ({ terms: { accepted, isForGame, reward } }: WiredTrade): string => {
  if (reward.length > 0) return 'Wired trade';
  if (isForGame) return 'Pay to play';
  return accepted === 'payments' ? 'Payment' : 'Put in the chest';
};

export const WiredTradePanel = (props: WiredTradePanelProps) => {
  const { building, loadCreditTypeIds, trading } = props.controls;
  const [isConfirming, setIsConfirming] = createSignal(false);
  const creditTypeIds = createMemo(() => loadCreditTypeIds());
  const commands = {
    ...trading,
    accept: (): void => {
      setIsConfirming(true);
      trading.accept();
    },
    reconsider: (): void => {
      setIsConfirming(false);
    },
  };
  return (
    <Panel title={findTitle(props.trade)} onClose={trading.cancel}>
      <TradeDeadline endsAt={props.trade.endsAt} />
      <Loading>
        <TradeTerms trade={props.trade} loadDescriber={building.loadDescriber} />
        <TradeTable
          building={building}
          commands={commands}
          ownSide={props.trade.given}
          otherSide={props.trade.terms.reward.length > 0 ? props.trade.received : undefined}
          otherName="Wired"
          otherVerb="gives you"
          advice="Check what you give. If you offer more than the payment, you keep the rest."
          isAwaitingConfirmation={isConfirming()}
          canAccept={props.trade.canAccept}
          canGoBack
          canOffer={(owned) =>
            canPayWith(props.trade.terms, owned, owned.kind === 'floor' && creditTypeIds().has(owned.typeId))
          }
        />
      </Loading>
    </Panel>
  );
};
