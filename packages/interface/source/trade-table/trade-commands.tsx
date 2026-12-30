import { Match, Show, Switch } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { TradeControls } from '../trade-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

const CHECKING_MILLISECONDS = 3000;

interface TradeCommandsProps {
  readonly commands: Omit<TradeControls['commands'], 'start' | 'offer' | 'withdraw'>;
  readonly hasAccepted: boolean;
  readonly isAwaitingConfirmation: boolean;
  readonly canAccept: boolean;
  readonly canGoBack: boolean;
}

interface ConfirmButtonProps {
  readonly hasConfirmed: boolean;
  readonly onConfirm: () => void;
}

const ConfirmButton = (props: ConfirmButtonProps) => {
  const readText = useWindowTexts();
  const readyAt = performance.now() + CHECKING_MILLISECONDS;
  const secondsLeft = createCountdown(() => readyAt);
  return (
    <PushButton isDisabled={props.hasConfirmed || secondsLeft() > 0} onPress={props.onConfirm}>
      {secondsLeft() > 0
        ? readText('inventory.trading.countdown', { counter: secondsLeft() })
        : readText('inventory.trading.confirm')}
    </PushButton>
  );
};

export const TradeCommands = (props: TradeCommandsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Switch
        fallback={
          <PushButton isDisabled={!props.canAccept} onPress={() => props.commands.accept()}>
            {readText('inventory.trading.accept')}
          </PushButton>
        }
      >
        <Match when={props.isAwaitingConfirmation}>
          <ConfirmButton hasConfirmed={props.hasAccepted} onConfirm={() => props.commands.confirm()} />
          <Show when={props.canGoBack}>
            <PushButton onPress={() => props.commands.reconsider()}>{readText('inventory.trading.modify')}</PushButton>
          </Show>
        </Match>
        <Match when={props.hasAccepted}>
          <PushButton onPress={() => props.commands.reconsider()}>{readText('inventory.trading.modify')}</PushButton>
        </Match>
      </Switch>
      <PushButton onPress={() => props.commands.cancel()}>{readText('generic.cancel')}</PushButton>
    </>
  );
};
