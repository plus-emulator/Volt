import type { GroupAccess, GroupDetails } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface JoinButtonProps {
  readonly details: GroupDetails;
  readonly onJoin: GroupControls['commands']['join'];
  readonly locateImage?: GroupControls['locateImage'];
}

const TYPE_ICONS: Readonly<Record<GroupAccess, string>> = {
  open: 'guilds/grouptype_icon_5.png',
  request: 'guilds/grouptype_icon_1.png',
  closed: 'guilds/grouptype_icon_2.png',
};

const TypeIcon = (props: Pick<JoinButtonProps, 'details' | 'locateImage'>) => (
  <Show when={props.locateImage}>
    {(locate) => <img src={locate()(TYPE_ICONS[props.details.access])} alt="" data-group-type />}
  </Show>
);

export const JoinButton = (props: JoinButtonProps) => {
  const join = (): void => props.onJoin(props.details.id);
  return (
    <Switch>
      <Match when={props.details.role !== 'none'}>{undefined}</Match>
      <Match when={props.details.access === 'open'}>
        <PushButton onPress={join}>
          <TypeIcon {...props} />
          Join Group
        </PushButton>
      </Match>
      <Match when={props.details.access === 'request'}>
        <PushButton onPress={join}>
          <TypeIcon {...props} />
          Request membership
        </PushButton>
      </Match>
      <Match when={props.details.access === 'closed'}>
        <PushButton isDisabled onPress={join}>
          <TypeIcon {...props} />
          Group closed
        </PushButton>
      </Match>
    </Switch>
  );
};
