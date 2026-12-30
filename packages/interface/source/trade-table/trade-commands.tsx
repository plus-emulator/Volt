import { type Element as SolidElement, Match, Switch } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { TradeControls } from '../trade-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

export const CHECKING_MILLISECONDS = 3000;

export type TradeAnswers = Pick<TradeControls['commands'], 'accept' | 'confirm'> &
  Partial<Pick<TradeControls['commands'], 'reconsider'>>;

interface TradeCommandsProps {
  readonly commands: TradeAnswers;
  readonly hasAccepted: boolean;
  readonly isAwaitingConfirmation: boolean;
  readonly canAccept: boolean;
  readonly note?: SolidElement;
  readonly onCancel: () => void;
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
        </Match>
        <Match when={props.hasAccepted}>
          <PushButton onPress={() => props.commands.reconsider?.()}>{readText('inventory.trading.modify')}</PushButton>
        </Match>
      </Switch>
      {props.note}
      <PushButton onPress={props.onCancel}>{readText('generic.cancel')}</PushButton>
    </>
  );
};
