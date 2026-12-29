import { createSignal, Match, onCleanup, Switch } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { TradeControls } from '../trade-controls.ts';

const SECONDS_TO_CHECK = 3;

interface TradeCommandsProps {
  readonly commands: TradeControls['commands'];
  readonly hasAccepted: boolean;
  readonly isAwaitingConfirmation: boolean;
}

interface ConfirmButtonProps {
  readonly hasConfirmed: boolean;
  readonly onConfirm: () => void;
}

const ConfirmButton = (props: ConfirmButtonProps) => {
  const [secondsLeft, setSecondsLeft] = createSignal(SECONDS_TO_CHECK);
  const countdown = setInterval(() => setSecondsLeft((seconds) => Math.max(0, seconds - 1)), 1000);
  onCleanup(() => clearInterval(countdown));
  return (
    <PushButton isMainAction isDisabled={props.hasConfirmed || secondsLeft() > 0} onPress={props.onConfirm}>
      {secondsLeft() > 0 ? `Please wait... ${secondsLeft()}` : 'Confirm'}
    </PushButton>
  );
};

export const TradeCommands = (props: TradeCommandsProps) => (
  <>
    <Switch
      fallback={
        <PushButton isMainAction onPress={() => props.commands.accept()}>
          Accept trade
        </PushButton>
      }
    >
      <Match when={props.isAwaitingConfirmation}>
        <ConfirmButton hasConfirmed={props.hasAccepted} onConfirm={() => props.commands.confirm()} />
      </Match>
      <Match when={props.hasAccepted}>
        <PushButton onPress={() => props.commands.reconsider()}>Modify trade</PushButton>
      </Match>
    </Switch>
    <PushButton onPress={() => props.commands.cancel()}>Cancel</PushButton>
  </>
);
