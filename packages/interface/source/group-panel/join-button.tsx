import type { GroupDetails } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface JoinButtonProps {
  readonly details: GroupDetails;
  readonly onJoin: GroupControls['commands']['join'];
}

export const JoinButton = (props: JoinButtonProps) => {
  const join = (): void => props.onJoin(props.details.id);
  return (
    <Switch>
      <Match when={props.details.role !== 'none'}>{undefined}</Match>
      <Match when={props.details.access === 'open'}>
        <PushButton onPress={join}>Join Group</PushButton>
      </Match>
      <Match when={props.details.access === 'request'}>
        <PushButton onPress={join}>Request membership</PushButton>
      </Match>
      <Match when={props.details.access === 'closed'}>
        <PushButton isDisabled onPress={join}>
          Group closed
        </PushButton>
      </Match>
    </Switch>
  );
};
